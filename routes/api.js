'use strict';

const { Board: BoardModel, Thread: ThreadModel, Reply: ReplyModel, Board } = require('../models');

module.exports = function (app) {

  app.route('/api/threads/:board')
    .post(async (req, res) => {
      const { text, delete_password } = req.body;
      let board = req.body.board || req.params.board;

      const newThread = new ThreadModel({
        text: text,
        delete_password: delete_password,
        replies: [],
      });

      try {
        let boardData = await BoardModel.findOne({ name: board });
        if (!boardData) {
          boardData = new BoardModel({ name: board, threads: [] });
        }
        boardData.threads.push(newThread);
        await boardData.save();
        res.json(newThread);
      } catch (err) {
        res.status(500).send("Error saving thread");
      }
    })
    .get(async (req, res) => {
      const board = req.params.board;
      try {
        const data = await BoardModel.findOne({ name: board });
        if (!data) {
          return res.json([]);
        }


        const threads = data.threads
          .sort((a, b) => b.bumped_on - a.bumped_on)
          .slice(0, 10)
          .map(thread => {

            const threadObj = thread.toObject();

            const replycount = threadObj.replies.length;


            const recentReplies = threadObj.replies
              .sort((a, b) => b.created_on - a.created_on)
              .slice(0, 3)
              .map(reply => {
                const { delete_password, reported, ...replySafe } = reply;
                return replySafe;
              });

            return {
              _id: threadObj._id,
              text: threadObj.text,
              created_on: threadObj.created_on,
              bumped_on: threadObj.bumped_on,
              replies: recentReplies,
              replycount: replycount
            };
          });

        res.json(threads);
      } catch (err) {
        res.status(500).send("Error fetching threads");
      }
    })
    .put(async (req, res) => {
      const { thread_id, report_id } = req.body;
      const board = req.params.board;
      const idToReport = thread_id || report_id;

      try {
        const boardData = await BoardModel.findOne({ name: board });
        if (!boardData) return res.send("Board not found");

        const thread = boardData.threads.id(idToReport);
        if (!thread) return res.send("Thread not found");

        thread.reported = true;
        await boardData.save();
        res.send("reported");
      } catch (err) {
        res.send("Error reporting thread");
      }
    })
    .delete(async (req, res) => {
      console.log("delete thread:", req.body);
      const { thread_id, delete_password } = req.body;
      const board = req.params.board;

      try {
        const boardData = await BoardModel.findOne({ name: board });

        if (!boardData) {
          return res.send("Board not found");
        }

        const threadToDelete = boardData.threads.id(thread_id);

        if (!threadToDelete) {
          return res.send("thread not found");
        }

        if (threadToDelete.delete_password === delete_password) {

          threadToDelete.deleteOne();
          await boardData.save();
          res.send("success");
        } else {
          res.send("incorrect password");
        }
      } catch (err) {
        console.error(err);
        res.status(500).send("Error during deletion");
      }
    });

  app.route('/api/replies/:board')
    .post(async (req, res) => {
      const { thread_id, text, delete_password } = req.body;
      const board = req.params.board;
      const now = new Date();
      const newReply = {
        text: text,
        delete_password: delete_password,
        created_on: now,
        reported: false
      };

      try {
        const boardData = await BoardModel.findOne({ name: board });
        if (!boardData) return res.status(404).send("Board not found");

        const thread = boardData.threads.id(thread_id);
        if (!thread) return res.status(404).send("Thread not found");


        thread.bumped_on = now;
        thread.replies.push(newReply);

        await boardData.save();

        if (req.body.thread_id) {
          res.json(thread);
        } else {
          res.redirect('/b/' + board + '/' + thread_id + '/');
        }
      } catch (err) {
        res.status(500).send("Error posting reply");
      }
    })

    .get(async (req, res) => {
      const board = req.params.board;
      const thread_id = req.query.thread_id;

      try {
        const data = await BoardModel.findOne({ name: board });
        if (!data) return res.status(404).json({ error: "No board with this name" });

        const thread = data.threads.id(thread_id);
        if (!thread) return res.status(404).json({ error: "Thread not found" });


        const threadObj = thread.toObject();
        delete threadObj.delete_password;
        delete threadObj.reported;

        threadObj.replies.forEach(reply => {
          delete reply.delete_password;
          delete reply.reported;
        });

        res.json(threadObj);
      } catch (err) {
        res.status(500).send("Error fetching replies");
      }
    })

    .put(async (req, res) => {
      const { thread_id, reply_id } = req.body;
      const board = req.params.board;

      try {
        const data = await BoardModel.findOne({ name: board });
        if (!data) return res.send("Board not found");

        const thread = data.threads.id(thread_id);
        const reply = thread.replies.id(reply_id);

        reply.reported = true;

        await data.save();
        res.send("reported");
      } catch (err) {
        res.send("Error reporting reply");
      }
    })

    .delete(async (req, res) => {
      const { thread_id, reply_id, delete_password } = req.body;
      const board = req.params.board;

      try {
        const data = await BoardModel.findOne({ name: board });
        if (!data) return res.send("Board not found");

        const thread = data.threads.id(thread_id);
        if (!thread) return res.send("thread not found");

        const reply = thread.replies.id(reply_id);
        if (!reply) return res.send("reply not found");

        if (reply.delete_password === delete_password) {

          reply.text = '[deleted]';


          await data.save();
          res.send("success");
        } else {
          res.send("incorrect password");
        }
      } catch (err) {
        console.error(err);
        res.send("Error deleting reply");
      }
    });
};