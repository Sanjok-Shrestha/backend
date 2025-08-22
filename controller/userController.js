const User = require("../model/userModel");
const bcrypt = require("bcrypt");
var jwt = require("jsonwebtoken");
const Profile = require("../model/ProfileModel");

async function createUserController(req, res) {
  const name = req.body.name;
  const email = req.body.email;
  const password = req.body.password;

  if (!name || !email || !password) {
    return res.status(400).json({
      message: "All Fields are required",
    });
  }

  const checkUser = await User.findOne({ email });
  if (checkUser) {
    return res.status(400).json({
      message: "User with this email already exists",
    });
  }

  const encryptPassword = await bcrypt.hash(password, 10);

  const data = {
    name,
    email,
    password: encryptPassword,
  };

  const user = new User(data);
  await user.save();

  const profileData = {
    user: user?._id,
    bio: "",
    profilePicture: "",
    skills: [],
    github: "",
    linkedin: "",
    portfolioUrl: "",
  };
  const profile = new Profile(profileData);
  await profile.save();

  res.status(201).json({
    message: "User Created",
    user: user,
  });
}
async function loginHandleController(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      message: "All Fields are required",
    });
  }

  const checkUser = await User.findOne({ email }).select("+password");
  if (!checkUser) {
    return res.status(400).json({
      message: "User with this email does not exist",
    });
  }

  const comparePassword = await bcrypt.compare(password, checkUser.password);
  if (comparePassword) {
    const token = jwt.sign(
      {
        id: checkUser._id,
        role: checkUser.role,
      },
      process.env.AUTH_SECRET_KEY,
      {
        expiresIn: "1h",
      }
    );

    res.status(200).json({
      message: "Login Successful",
      accessToken: token,
    });
  } else {
    return res.status(400).json({
      message: "Invalid Credentials",
    });
  }
}


async function getUserListController(req, res) {
  const userList = await User.find();

  res.status(200).json({
    message: "User List",
    users: userList,
  });
}

async function updateProfileMeController(req, res) {
  try {
    const userId = req.user.id || req.user._id;
    const { name, bio, email, skills, profilePicture, github, linkedin, portfolioUrl } = req.body;

    // Update user basic info
    await User.findByIdAndUpdate(userId, { name, email });

    // Update profile info
    const updatedProfile = await Profile.findOneAndUpdate(
      { user: userId },
      { bio, skills, profilePicture, github, linkedin, portfolioUrl },
      { new: true }
    ).populate("user");

    if (!updatedProfile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.json({
      message: "Profile updated successfully",
      profile: updatedProfile,
    });
  } catch (err) {
    res.status(500).json({ message: "Error updating profile", error: err.message });
  }
}

async function viewMyProfileController(req, res) {
  try {
    const userId = req.user.id || req.user._id;
    const profile = await Profile.findOne({ user: userId }).populate("user");
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    res.json({
      name: profile.user.name,
      bio: profile.bio,
      email: profile.user.email,
      skills: profile.skills,
      profilePicture: profile.profilePicture,
      github: profile.github,
      linkedin: profile.linkedin,
      portfolioUrl: profile.portfolioUrl,
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching profile", error: err.message });
  }
}

async function viewProfileofUserController(req, res) {
  try {
    const userId = req.params.id;
    const profile = await Profile.findOne({ user: userId }).populate("user");
    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }
    res.json({
      name: profile.user.name,
      bio: profile.bio,
      email: profile.user.email,
      skills: profile.skills,
      profilePicture: profile.profilePicture,
      github: profile.github,
      linkedin: profile.linkedin,
      portfolioUrl: profile.portfolioUrl,
    });
  } catch (err) {
    res.status(500).json({ message: "Error fetching profile", error: err.message });
  }
}


module.exports = {
  createUserController,
  loginHandleController,
  getUserListController,
  updateProfileMeController,
  viewMyProfileController,
  viewProfileofUserController,
};