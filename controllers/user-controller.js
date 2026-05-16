import User from '../models/User.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import UserDto from '../dtos/user-dto.js';

const generateTokens = (payload) => {
    const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET, { expiresIn: '30m' });
    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET, { expiresIn: '30d' });
    return { accessToken, refreshToken };
};

class UserController {
    async registration(req, res) {
        try {
            const { email, password } = req.body;

            // Validation
            if (!email || !password) {
                return res.status(400).json({ message: "Email and password are required" });
            }

            if (password.length < 6) {
                return res.status(400).json({ message: "Password must be at least 6 characters" });
            }

            const existingUser = await User.findOne({ email });
            if (existingUser) {
                return res.status(400).json({ message: "User already exists" });
            }

            const hashPassword = await bcrypt.hash(password, 10);
            const user = await User.create({ email, password: hashPassword });
            const userDto = new UserDto(user);
            const tokens = generateTokens({ ...userDto });

            res.status(201).json({ ...tokens, user: userDto });
        } catch (e) {
            console.error('Registration error:', e.message);
            res.status(500).json({ message: e.message });
        }
    }

    async login(req, res) {
        try {
            const { email, password } = req.body;

            // Validation
            if (!email || !password) {
                return res.status(400).json({ message: "Email and password are required" });
            }

            const user = await User.findOne({ email });
            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }

            const isPassEquals = await bcrypt.compare(password, user.password);
            if (!isPassEquals) {
                return res.status(400).json({ message: "Invalid password" });
            }

            const userDto = new UserDto(user);
            const tokens = generateTokens({ ...userDto });

            res.json({ ...tokens, user: userDto });
        } catch (e) {
            console.error('Login error:', e.message);
            res.status(500).json({ message: e.message });
        }
    }

    async getUsers(req, res) {
        try {
            const users = await User.find().select('-password');
            res.json(users);
        } catch (e) {
            console.error('Error fetching users:', e.message);
            res.status(500).json({ message: e.message });
        }
    }

    async getUser(req, res) {
        try {
            const { userId } = req.params;
            const user = await User.findById(userId).select('-password');

            if (!user) {
                return res.status(404).json({ message: "User not found" });
            }

            res.json(user);
        } catch (e) {
            console.error('Error fetching user:', e.message);
            res.status(500).json({ message: e.message });
        }
    }
}

export default new UserController();
