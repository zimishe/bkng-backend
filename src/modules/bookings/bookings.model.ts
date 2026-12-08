import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../common/services/sequelize";
import {
  IBookingAttributes,
  ICreateBookingDataPayload,
} from "./bookings.types";
import { UserModel } from "../../common/models/users";
import { ListingModel } from "../listings/listings.model";

export const BookingModel = sequelize.define<
  Model<IBookingAttributes, ICreateBookingDataPayload>
>(
  "Booking",
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: sequelize.literal("uuidv7()"),
      allowNull: false,
    },
    listingId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    guestId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    guestsCount: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    status: {
      type: DataTypes.ENUM("pending", "confirmed", "cancelled", "completed"),
      allowNull: false,
    },
    checkIn: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    checkOut: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },

    createdAt: DataTypes.TIME,
    updatedAt: DataTypes.TIME,
  },
  {
    tableName: "bookings",
    underscored: true,
    timestamps: true,
  },
);

BookingModel.belongsTo(UserModel, {
  foreignKey: "guestId",
  as: "guest",
});

BookingModel.belongsTo(ListingModel, {
  foreignKey: "listingId",
  as: "listing",
});
