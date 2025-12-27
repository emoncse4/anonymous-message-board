const chaiHttp = require('chai-http');
const chai = require('chai');
const assert = chai.assert;
const server = require('../server');
chai.use(chaiHttp);

let testThread_id;
let testReply_id;

suite('Functional Tests', function () {
    this.timeout(5000); // Give database time to respond

    suite("10 functional tests", function () {
        
        // 1. POST THREAD
        test("Creating a new thread: POST request to /api/threads/{board}", function (done) {
            chai.request(server)
                .post('/api/threads/test-board')
                .send({ text: "test text", delete_password: "test" })
                .end(function (err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body.text, "test text");
                    testThread_id = res.body._id;
                    done();
                });
        });

        // 2. GET THREADS
        test("Viewing the 10 most recent threads: GET request to /api/threads/{board}", function (done) {
            chai.request(server)
                .get('/api/threads/test-board')
                .end(function (err, res) {
                    assert.equal(res.status, 200);
                    assert.isArray(res.body);
                    assert.exists(res.body[0]);
                    done();
                });
        });

        // 3. DELETE THREAD (Incorrect Password)
        test("Deleting a thread with the incorrect password", function (done) {
            chai.request(server)
                .delete('/api/threads/test-board')
                .send({ thread_id: testThread_id, delete_password: "incorrect" })
                .end(function (err, res) {
                    assert.equal(res.text, "incorrect password");
                    done();
                });
        });

        // 4. PUT THREAD (Report)
        test("Reporting a thread: PUT request to /api/threads/{board}", function (done) {
            chai.request(server)
                .put('/api/threads/test-board')
                .send({ thread_id: testThread_id })
                .end(function (err, res) {
                    assert.equal(res.text, "reported");
                    done();
                });
        });

        // 5. POST REPLY
        test("Creating a new reply: POST request to /api/replies/{board}", function (done) {
            chai.request(server)
                .post('/api/replies/test-board')
                .send({ thread_id: testThread_id, text: "test reply", delete_password: "testreply" })
                .end(function (err, res) {
                    assert.equal(res.status, 200);
                    // Locate the last reply in the returned thread object
                    const replies = res.body.replies;
                    testReply_id = replies[replies.length - 1]._id;
                    assert.equal(replies[replies.length - 1].text, "test reply");
                    done();
                });
        });

        // 6. GET REPLIES
        test("Viewing a single thread with all replies: GET request to /api/replies/{board}", function (done) {
            chai.request(server)
                .get('/api/replies/test-board')
                .query({ thread_id: testThread_id })
                .end(function (err, res) {
                    assert.equal(res.status, 200);
                    assert.equal(res.body._id, testThread_id);
                    assert.property(res.body, 'replies');
                    done();
                });
        });

        // 7. DELETE REPLY (Incorrect Password)
        test("Deleting a reply with the incorrect password", function (done) {
            chai.request(server)
                .delete('/api/replies/test-board')
                .send({ thread_id: testThread_id, reply_id: testReply_id, delete_password: "wrong" })
                .end(function (err, res) {
                    assert.equal(res.text, "incorrect password");
                    done();
                });
        });

        // 8. PUT REPLY (Report)
        test("Reporting a reply: PUT request to /api/replies/{board}", function (done) {
            chai.request(server)
                .put('/api/replies/test-board')
                .send({ thread_id: testThread_id, reply_id: testReply_id })
                .end(function (err, res) {
                    assert.equal(res.text, "reported");
                    done();
                });
        });

        // 9. DELETE REPLY (Correct Password)
        test("Deleting a reply with the correct password", function (done) {
            chai.request(server)
                .delete('/api/replies/test-board')
                .send({ thread_id: testThread_id, reply_id: testReply_id, delete_password: "testreply" })
                .end(function (err, res) {
                    assert.equal(res.text, "success");
                    done();
                });
        });

        // 10. DELETE THREAD (Correct Password)
        test("Deleting a thread with the correct password", function (done) {
            chai.request(server)
                .delete('/api/threads/test-board')
                .send({ thread_id: testThread_id, delete_password: "test" })
                .end(function (err, res) {
                    assert.equal(res.text, "success");
                    done();
                });
        });
    });
});