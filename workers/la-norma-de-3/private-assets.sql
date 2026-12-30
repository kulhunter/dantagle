-- Apply only to a dedicated private D1 binding (not ORDERS).
CREATE TABLE IF NOT EXISTS private_asset_release (
  id TEXT PRIMARY KEY,
  manifest_sha256 TEXT NOT NULL CHECK(length(manifest_sha256)=64),
  file_count INTEGER NOT NULL CHECK(file_count BETWEEN 1 AND 300),
  complete INTEGER NOT NULL DEFAULT 0 CHECK(complete IN(0,1))
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS private_asset_file (
  release TEXT NOT NULL REFERENCES private_asset_release(id),
  key TEXT NOT NULL,
  size INTEGER NOT NULL CHECK(size BETWEEN 1 AND 16777216),
  sha256 TEXT NOT NULL CHECK(length(sha256)=64),
  PRIMARY KEY (release,key)
) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS private_asset_part (
  release TEXT NOT NULL,
  key TEXT NOT NULL,
  part INTEGER NOT NULL CHECK(part BETWEEN 0 AND 341),
  data BLOB NOT NULL CHECK(length(data) BETWEEN 1 AND 49152),
  PRIMARY KEY (release,key,part),
  FOREIGN KEY(release,key) REFERENCES private_asset_file(release,key)
) WITHOUT ROWID;
