import { DataTypes } from 'sequelize';
import sequelize from '../config/database';

export const Permission = sequelize.define('Permission', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  name: {
    type: new DataTypes.STRING(64),
    allowNull: false,
    unique: true,
  },
  displayName: {
    type: new DataTypes.STRING(128),
    allowNull: false,
  },
  module: {
    type: new DataTypes.STRING(64),
    allowNull: false,
  },
  action: {
    type: new DataTypes.STRING(32),
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  isCustom: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
}, {
  tableName: 'permissions',
  indexes: [
    { unique: true, fields: ['name'] },
    { fields: ['module'] },
    { fields: ['action'] },
    { fields: ['isCustom'] },
  ],
});
