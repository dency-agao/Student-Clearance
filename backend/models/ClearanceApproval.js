import { DataTypes } from "sequelize";
import sequelize from "../config/db.js";

// History record for every decision made on a ClearanceRequest
const ClearanceApproval = sequelize.define(
  "ClearanceApproval",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    clearanceRequestId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "clearance_requests", key: "id" },
      onDelete: "CASCADE",
    },
    officerId: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: "users", key: "id" },
    },
    action: {
      type: DataTypes.ENUM("approved", "rejected", "more_info_required", "submitted", "resubmitted"),
      allowNull: false,
    },
    remarks: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
    actionDate: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    submissionSnapshot: {
      type: DataTypes.INTEGER,
      allowNull: true,
      comment: "Submission count at time of this action",
    },
  },
  {
    tableName: "clearance_approvals",
    timestamps: true,
  }
);

export default ClearanceApproval;
