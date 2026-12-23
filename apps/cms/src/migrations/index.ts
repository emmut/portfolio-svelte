import * as migration_20261222_075120_initial from './20261222_075120_initial';
import * as migration_20261222_085751_enable_project_autosave from './20261222_085751_enable_project_autosave';
import * as migration_20261223_204141_remove_import_metadata from './20261223_204141_remove_import_metadata';

export const migrations = [
  {
    up: migration_20261222_075120_initial.up,
    down: migration_20261222_075120_initial.down,
    name: '20261222_075120_initial',
  },
  {
    up: migration_20261222_085751_enable_project_autosave.up,
    down: migration_20261222_085751_enable_project_autosave.down,
    name: '20261222_085751_enable_project_autosave',
  },
  {
    up: migration_20261223_204141_remove_import_metadata.up,
    down: migration_20261223_204141_remove_import_metadata.down,
    name: '20261223_204141_remove_import_metadata'
  },
];
