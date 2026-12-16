const asyncHandler = require("express-async-handler");
const { Op } = require("sequelize");
const { Task } = require("../models");

const VALID_PRIORITIES = ["low", "medium", "high"];
const VALID_STATUSES = ["pending", "completed"];

const getTasks = asyncHandler(async (req, res) => {
  const { status, priority, search, sortBy = "createdAt", order = "DESC" } = req.query;
  const where = { userId: req.user.id };

  if (search && String(search).trim()) {
    const term = `%${String(search).trim()}%`;
    where[Op.or] = [
      { title: { [Op.like]: term } },
      { description: { [Op.like]: term } }
    ];
  }

  if (status) {
    if (!VALID_STATUSES.includes(status)) {
      res.status(400);
      throw new Error("status must be pending or completed.");
    }
    where.status = status;
  }

  if (priority) {
    if (!VALID_PRIORITIES.includes(priority)) {
      res.status(400);
      throw new Error("priority must be low, medium or high.");
    }
    where.priority = priority;
  }

  const allowedSortFields = ["dueDate", "createdAt", "updatedAt", "title", "priority"];
  if (!allowedSortFields.includes(sortBy)) {
    res.status(400);
    throw new Error(`sortBy must be one of: ${allowedSortFields.join(", ")}.`);
  }

  const normalizedOrder = String(order).toUpperCase();
  if (!["ASC", "DESC"].includes(normalizedOrder)) {
    res.status(400);
    throw new Error("order must be ASC or DESC.");
  }

  const [tasks, allUserTasks] = await Promise.all([
    Task.findAll({
      where,
      order: [[sortBy, normalizedOrder]]
    }),
    Task.findAll({
      where: { userId: req.user.id },
      attributes: ["status", "priority", "dueDate"],
      raw: true
    })
  ]);

  const today = new Date();
  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 7);
  const todayStr = today.toISOString().slice(0, 10);
  const nextWeekStr = nextWeek.toISOString().slice(0, 10);

  const summary = {
    views: {
      all: allUserTasks.length,
      pending: 0,
      completed: 0,
      dueSoon: 0
    },
    priority: {
      high: 0,
      medium: 0,
      low: 0
    }
  };

  for (const item of allUserTasks) {
    if (item.status === "pending") {
      summary.views.pending += 1;
      if (item.dueDate && item.dueDate >= todayStr && item.dueDate <= nextWeekStr) {
        summary.views.dueSoon += 1;
      }
    } else if (item.status === "completed") {
      summary.views.completed += 1;
    }

    if (item.priority === "high") summary.priority.high += 1;
    else if (item.priority === "medium") summary.priority.medium += 1;
    else if (item.priority === "low") summary.priority.low += 1;
  }

  res.json({
    success: true,
    message: "Tasks fetched successfully.",
    data: {
      tasks,
      count: tasks.length,
      summary
    }
  });
});

const createTask = asyncHandler(async (req, res) => {
  try{
console.log("Received request to create task:", req.body);
  const { title, description, priority, status, dueDate } = req.body;

  if (!title || !String(title).trim()) {
    res.status(400);
    throw new Error("Task title is required.");
  }
  if (priority && !VALID_PRIORITIES.includes(priority)) {
    res.status(400);
    throw new Error("priority must be low, medium or high.");
  }
  if (status && !VALID_STATUSES.includes(status)) {
    res.status(400);
    throw new Error("status must be pending or completed.");
  }
  console.log(">>>>>>>>")
  const task = await Task.create({
    title: String(title).trim(),
    description: description ?? null,
    priority: priority || "medium",
    status: status || "pending",
    dueDate: dueDate || null,
    userId: req.user.id
  });
  console.log("Task created successfully:");

  res.status(201).json({
    success: true,
    message: "Task created successfully.",
    data: { task }
  });
  }catch(error){
    console.error("Error creating task:", error);
    res.status(500).json({
      success: false,
      message: "Failed to create task."
    });
  }

});

const getTaskById = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    where: { id: req.params.id, userId: req.user.id }
  });
  if (!task) {
    res.status(404);
    throw new Error("Task not found.");
  }

  res.json({ success: true, message: "Task fetched successfully.", data: { task } });
});

const updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    where: { id: req.params.id, userId: req.user.id }
  });
  if (!task) {
    res.status(404);
    throw new Error("Task not found.");
  }

  const allowedFields = ["title", "description", "priority", "status", "dueDate"];
  const updates = {};
  for (const field of allowedFields) {
    if (Object.prototype.hasOwnProperty.call(req.body, field)) {
      updates[field] = req.body[field];
    }
  }

  if (updates.title !== undefined && !String(updates.title).trim()) {
    res.status(400);
    throw new Error("Task title cannot be empty.");
  }
  if (updates.priority !== undefined && !VALID_PRIORITIES.includes(updates.priority)) {
    res.status(400);
    throw new Error("priority must be low, medium or high.");
  }
  if (updates.status !== undefined && !VALID_STATUSES.includes(updates.status)) {
    res.status(400);
    throw new Error("status must be pending or completed.");
  }
  if (updates.title !== undefined) updates.title = String(updates.title).trim();

  await task.update(updates);
  res.json({ success: true, message: "Task updated successfully.", data: { task } });
});

const deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    where: { id: req.params.id, userId: req.user.id }
  });
  if (!task) {
    res.status(404);
    throw new Error("Task not found.");
  }

  await task.destroy();
  res.json({ success: true, message: "Task deleted successfully." });
});

const toggleComplete = asyncHandler(async (req, res) => {
  const task = await Task.findOne({
    where: { id: req.params.id, userId: req.user.id }
  });
  if (!task) {
    res.status(404);
    throw new Error("Task not found.");
  }

  task.status = task.status === "completed" ? "pending" : "completed";
  await task.save();

  res.json({
    success: true,
    message: `Task marked as ${task.status}.`,
    data: { task }
  });
});

const getNotifications = asyncHandler(async (req, res) => {
  const today = new Date();
  const nextWeek = new Date(today);
  nextWeek.setDate(today.getDate() + 7);
  const todayStr = today.toISOString().slice(0, 10);
  const nextWeekStr = nextWeek.toISOString().slice(0, 10);

  const tasks = await Task.findAll({
    where: {
      userId: req.user.id,
      status: "pending",
      dueDate: {
        [Op.ne]: null,
        [Op.lte]: nextWeekStr
      }
    },
    order: [["dueDate", "ASC"]]
  });

  const notifications = tasks.map((task) => {
    let type = "due_soon";
    let message = `Due soon (${task.dueDate})`;

    if (task.dueDate < todayStr) {
      type = "overdue";
      message = `Overdue (due ${task.dueDate})`;
    } else if (task.dueDate === todayStr) {
      type = "due_today";
      message = "Due today";
    }

    return {
      id: task.id,
      taskId: task.id,
      title: task.title,
      priority: task.priority,
      dueDate: task.dueDate,
      type,
      message
    };
  });

  res.json({
    success: true,
    message: "Notifications fetched successfully.",
    data: {
      notifications,
      count: notifications.length
    }
  });
});

module.exports = {
  getTasks,
  createTask,
  getTaskById,
  updateTask,
  deleteTask,
  toggleComplete,
  getNotifications
};
