import kvlite


def test_set_and_get(tmp_path):
  store = kvlite.PersistentStore(tmp_path / "test.db")

  store.set("biz:42:service:haircut", "30min|15$")

  assert store.get("biz:42:service:haircut") == "30min|15$"
  assert store.get("missing") is None


def test_keys_with_prefix(tmp_path):
  store = kvlite.PersistentStore(tmp_path / "test.db")

  store.set("biz:42:slot:17:00", "Ralph")
  store.set("biz:42:slot:10:00", "Maya")
  store.set("biz:4:slot:12:00", "Trap")

  assert store.keys_with_prefix("biz:42:") == ["biz:42:slot:10:00", "biz:42:slot:17:00"]


def test_data_survives_reopen(tmp_path):
  path = tmp_path / "test.db"

  store = kvlite.PersistentStore(path)

  store.set("biz:42:slot:17:00", "Ralph")
  del store

  new_store = kvlite.PersistentStore(path)

  assert new_store.get("biz:42:slot:17:00") == "Ralph"