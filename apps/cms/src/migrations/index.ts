import * as migration_20261221_222113_initial from './20261221_222113_initial';

export const migrations = [
  {
    up: migration_20261221_222113_initial.up,
    down: migration_20261221_222113_initial.down,
    name: '20261221_222113_initial'
  },
];
