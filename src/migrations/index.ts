import * as migration_20261129_205710_initial from './20261129_205710_initial';
import * as migration_20261129_212515_properties_and_user_role from './20261129_212515_properties_and_user_role';
import * as migration_20261129_214910_add_user_role from './20261129_214910_add_user_role';
import * as migration_20261202_203848_drop_owner_role from './20261202_203848_drop_owner_role';
import * as migration_20261203_163643_add_owner_role from './20261203_163643_add_owner_role';

export const migrations = [
  {
    up: migration_20261129_205710_initial.up,
    down: migration_20261129_205710_initial.down,
    name: '20261129_205710_initial',
  },
  {
    up: migration_20261129_212515_properties_and_user_role.up,
    down: migration_20261129_212515_properties_and_user_role.down,
    name: '20261129_212515_properties_and_user_role',
  },
  {
    up: migration_20261129_214910_add_user_role.up,
    down: migration_20261129_214910_add_user_role.down,
    name: '20261129_214910_add_user_role',
  },
  {
    up: migration_20261202_203848_drop_owner_role.up,
    down: migration_20261202_203848_drop_owner_role.down,
    name: '20261202_203848_drop_owner_role',
  },
  {
    up: migration_20261203_163643_add_owner_role.up,
    down: migration_20261203_163643_add_owner_role.down,
    name: '20261203_163643_add_owner_role'
  },
];
