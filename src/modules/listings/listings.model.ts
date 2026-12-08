import { DataTypes, Model } from "sequelize";
import { sequelize } from "../../common/services/sequelize";
import { UserModel } from "../../common/models/users";
import {
  ICreateListingDataPayload,
  IListingAttributes,
} from "./listings.types";

export const ListingModel = sequelize.define<
  Model<IListingAttributes, ICreateListingDataPayload>
>(
  "Listing",
  {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: sequelize.literal("uuidv7()"),
      allowNull: false,
    },
    title: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    description: DataTypes.TEXT,
    country: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    city: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    address1: DataTypes.TEXT,
    address2: DataTypes.TEXT,
    zip: DataTypes.TEXT,
    price: {
      type: DataTypes.NUMBER,
      allowNull: false,
    },
    maxCapacity: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    currency: {
      type: DataTypes.CHAR(3),
      allowNull: false,
    },
    ownerId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    offerId: DataTypes.UUID,

    createdAt: DataTypes.TIME,
    updatedAt: DataTypes.TIME,
  },
  {
    tableName: "listings",
    underscored: true,
    timestamps: true,
  },
);

ListingModel.belongsTo(UserModel, {
  foreignKey: "ownerId",
  as: "owner",
});
