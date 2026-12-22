import * as migration_20261222_075120_initial from './20261222_075120_initial';

export const migrations = [
  {
    up: migration_20261222_075120_initial.up,
    down: migration_20261222_075120_initial.down,
    name: '20261222_075120_initial'
  },
];
