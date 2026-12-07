import { DataTypes } from 'sequelize';
import sequelize from '../config/database';

export const Role = sequelize.define('Role', {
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
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  isSystem: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
}, {
  tableName: 'roles',
  indexes: [
    { unique: true, fields: ['name'] },
  ],
});
