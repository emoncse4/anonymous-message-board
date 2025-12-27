const mongoose = require('mongoose');
const { Schema } = mongoose;

const ReplySchema = new Schema({
    text: { type: String },
    delete_password: { type: String },
    created_on: { type: Date, default: Date.now },
    bumped_on: { type: Date, default: Date.now },
    reported: { type: Boolean, default: false },
});

const ThreadSchema = new Schema({
    text: { type: String },
    delete_password: { type: String },
    reported: { type: Boolean, default: false },
    created_on: { type: Date, default: Date.now },
    bumped_on: { type: Date, default: Date.now },
    replies: { type: [ReplySchema] }
});

const BoardSchema = new Schema({
    name: { type: String, required: true },
    threads: { type: [ThreadSchema] }
});

const Reply = mongoose.model('Reply', ReplySchema);
const Thread = mongoose.model('Thread', ThreadSchema);
const Board = mongoose.model('Board', BoardSchema);

exports.Board = Board;
exports.Thread = Thread;
exports.Reply = Reply;