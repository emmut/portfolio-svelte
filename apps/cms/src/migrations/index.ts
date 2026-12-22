import * as migration_20261222_075120_initial from './20261222_075120_initial';
import * as migration_20261222_085751_enable_project_autosave from './20261222_085751_enable_project_autosave';

export const migrations = [
  {
    up: migration_20261222_075120_initial.up,
    down: migration_20261222_075120_initial.down,
    name: '20261222_075120_initial',
  },
  {
    up: migration_20261222_085751_enable_project_autosave.up,
    down: migration_20261222_085751_enable_project_autosave.down,
    name: '20261222_085751_enable_project_autosave'
  },
];
