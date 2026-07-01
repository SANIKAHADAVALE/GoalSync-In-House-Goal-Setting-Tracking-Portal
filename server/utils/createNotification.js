const Notification = require("../models/Notification");

const createNotification = async ({
    userId,
    title,
    message
}) => {

    await Notification.create({

        userId,

        title,

        message

    });

};

module.exports = {
    createNotification
};