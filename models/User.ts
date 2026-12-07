import { DataTypes } from 'sequelize';
import sequelize from '../config/database';

export const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  firstname: {
    type: new DataTypes.STRING(128),
    allowNull: false,
  },
  lastname: {
    type: new DataTypes.STRING(128),
    allowNull: false,
  },
  password: {
    type: new DataTypes.STRING(256),
    allowNull: false,
  },
  address: {
    type: new DataTypes.STRING(256),
    allowNull: false,
    defaultValue: '',
  },
  phoneNumber: {
    type: new DataTypes.STRING(20),
    allowNull: false,
    defaultValue: '',
  },
  email: {
    type: new DataTypes.STRING(128),
    allowNull: false,
    unique: true,
  },
  role: {
    type: new DataTypes.STRING(64),
    allowNull: false,
    defaultValue: 'user',
  },
  status: {
    type: new DataTypes.STRING(20),
    allowNull: false,
    defaultValue: 'active',
  },
  mustResetPassword: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
  avatar: {
    type: DataTypes.TEXT('medium'),
    allowNull: true,
  },
  isEmailVerified: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false,
  },
}, {
  tableName: 'users',
  indexes: [
    { fields: ['email'] },
    { fields: ['role'] },
    { fields: ['status'] },
  ],
});
