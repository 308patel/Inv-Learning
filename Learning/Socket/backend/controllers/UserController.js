import * as UserInterface from "../Interface/UserInterface.js";

export const createUser = async (req, res) => {
  const result = await UserInterface.createUser(req.body);
  return res.status(200).json(result);
};

export const loginUser = async (req, res) => {
  const result = await UserInterface.loginUser(req.body);
  return res.status(200).json(result);
};

export const loggedInUser = async (req, res) => {
  const result = await UserInterface.loggedInUser(req.user.id);
  return res.status(200).json(result);
};

export const viewProfile = async (req, res) => {
  const userId = req.params.userId;
  const loggedInUser = req.user.id;
  const result = await UserInterface.viewProfile(userId, loggedInUser);
  return res.status(200).json(result);
};
