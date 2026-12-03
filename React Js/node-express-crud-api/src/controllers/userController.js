const { users } = require('../data/store');

const getUsers = (req, res) => {
  res.status(200).json({ success: true, count: users.length, data: users });
};

const getUserById = (req, res) => {
  const user = users.find((item) => item.id === Number(req.params.id));
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.status(200).json({ success: true, data: user });
};

const createUser = (req, res) => {
  const { name, email, age } = req.body;

  console.log(">>>>>>>>>>>", req.body)
  if (!name  || !email || age === undefined || age === 0) {
    console.log(">>>>>>>>sss>>>", req.body)
    return res.status(400).json({ success: false, message: 'name, email and age are required' });
  }
  if (typeof name !== 'string' || typeof email !== 'string' || !Number.isFinite(Number(age)) || Number(age) < 0) {
    return res.status(400).json({ success: false, message: 'Provide a valid name, email and non-negative age' });
  }
  if (users.some((item) => item.email.toLowerCase() === email.trim().toLowerCase())) {
    return res.status(409).json({ success: false, message: 'Email already exists' });
  }

  const newUser = {
    id: users.length ? Math.max(...users.map((item) => item.id)) + 1 : 1,
    name: name.trim(),
    email: email.trim(),
    age: Number(age),
  };

  users.push(newUser);
  res.status(201).json({ success: true, message: 'User created successfully', data: newUser, users: users });
};

const updateUser = (req, res) => {
  const user = users.find((item) => item.id === Number(req.params.id));
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });

  const { name, email, age } = req.body;
  if (name === undefined && email === undefined && age === undefined) {
    return res.status(400).json({ success: false, message: 'Provide at least one field to update' });
  }
  if (name !== undefined && (typeof name !== 'string' || !name.trim())) {
    return res.status(400).json({ success: false, message: 'name must be a non-empty string' });
  }
  if (email !== undefined && (typeof email !== 'string' || !email.trim())) {
    return res.status(400).json({ success: false, message: 'email must be a non-empty string' });
  }
  if (age !== undefined && (!Number.isFinite(Number(age)) || Number(age) < 0)) {
    return res.status(400).json({ success: false, message: 'age must be a non-negative number' });
  }
  // if (email !== undefined && users.some((item) =>
  //   item.id !== user.id && item.email.toLowerCase() === email.trim().toLowerCase()
  // )) {
  //   return res.status(409).json({ success: false, message: 'Email already exists' });
  // }

  if (name !== undefined) user.name = name.trim();
  if (email !== undefined) user.email = email.trim();
  if (age !== undefined) user.age = Number(age);

  res.status(200).json({ success: true, message: 'User updated successfully', data: user });
};

const deleteUser = (req, res) => {
  const index = users.findIndex((item) => item.id === Number(req.params.id));
  if (index === -1) return res.status(404).json({ success: false, message: 'User not found' });

  const [deletedUser] = users.splice(index, 1);
  res.status(200).json({ success: true, message: 'User deleted successfully', data: deletedUser });
};

module.exports = { getUsers, getUserById, createUser, updateUser, deleteUser };
