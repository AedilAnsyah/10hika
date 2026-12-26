import * as migration_20261225_223851_initial from './20261225_223851_initial';
import * as migration_20261225_225053_catalog from './20261225_225053_catalog';
import * as migration_20261225_230521_journal from './20261225_230521_journal';
import * as migration_20261226_055802_hosted_media from './20261226_055802_hosted_media';

export const migrations = [
  {
    up: migration_20261225_223851_initial.up,
    down: migration_20261225_223851_initial.down,
    name: '20261225_223851_initial',
  },
  {
    up: migration_20261225_225053_catalog.up,
    down: migration_20261225_225053_catalog.down,
    name: '20261225_225053_catalog',
  },
  {
    up: migration_20261225_230521_journal.up,
    down: migration_20261225_230521_journal.down,
    name: '20261225_230521_journal',
  },
  {
    up: migration_20261226_055802_hosted_media.up,
    down: migration_20261226_055802_hosted_media.down,
    name: '20261226_055802_hosted_media'
  },
];
