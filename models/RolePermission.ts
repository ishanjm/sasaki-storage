import { DataTypes } from 'sequelize';
import sequelize from '../config/database';
import { Role } from './Role';
import { Permission } from './Permission';

export const RolePermission = sequelize.define('RolePermission', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true,
  },
  roleId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    references: {
      model: 'roles',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
  permissionId: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    references: {
      model: 'permissions',
      key: 'id',
    },
    onDelete: 'CASCADE',
  },
}, {
  tableName: 'role_permissions',
  indexes: [
    { unique: true, fields: ['roleId', 'permissionId'] },
    { fields: ['roleId'] },
    { fields: ['permissionId'] },
  ],
});

Role.belongsToMany(Permission, {
  through: RolePermission,
  foreignKey: 'roleId',
  otherKey: 'permissionId',
  as: 'permissions',
});

Permission.belongsToMany(Role, {
  through: RolePermission,
  foreignKey: 'permissionId',
  otherKey: 'roleId',
  as: 'roles',
});
