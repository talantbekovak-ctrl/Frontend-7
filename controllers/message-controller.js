import Message from '../models/Message.js';

class MessageController {
    async getMessages(req, res) {
        try {
            const { userId } = req.params;
            const currentUserId = req.user.id;

            if (!userId || !currentUserId) {
                return res.status(400).json({ message: "Missing required parameters" });
            }

            const messages = await Message.find({
                $or: [
                    { sender: currentUserId, receiver: userId },
                    { sender: userId, receiver: currentUserId }
                ]
            })
            .sort({ createdAt: 1 })
            .populate('sender', 'email')
            .populate('receiver', 'email');

            res.json(messages);
        } catch (e) {
            console.error('Error fetching messages:', e.message);
            res.status(500).json({ message: e.message });
        }
    }

    async deleteMessage(req, res) {
        try {
            const { messageId } = req.params;
            const currentUserId = req.user.id;

            const message = await Message.findById(messageId);
            if (!message) {
                return res.status(404).json({ message: "Message not found" });
            }

            if (message.sender.toString() !== currentUserId) {
                return res.status(403).json({ message: "Forbidden" });
            }

            await Message.findByIdAndDelete(messageId);
            res.json({ message: "Message deleted successfully" });
        } catch (e) {
            console.error('Error deleting message:', e.message);
            res.status(500).json({ message: e.message });
        }
    }
}

export default new MessageController();
