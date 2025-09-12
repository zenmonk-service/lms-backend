const router = require("express").Router();
const { leaveTypeControllers } = require("../controllers");

router
  .route("/leave-types")
  .get(leaveTypeControllers.getFilteredLeaveTypes)
  .post(leaveTypeControllers.createLeaveType);

router
  .route("/:leave_type_uuid")
  .get(leaveTypeControllers.getLeaveTypeById)
  .put(leaveTypeControllers.updateLeaveTypeById);

module.exports = router;
