const os = require("os");
const fs = require("fs/promises");
const path = require("path");

jest.mock("@google-cloud/storage", () => {
  const bucket = () => ({
    upload: jest.fn().mockResolvedValue(undefined),
    file: jest.fn().mockReturnValue({
      exists: jest.fn().mockResolvedValue([false]),
      download: jest.fn().mockResolvedValue(undefined)
    })
  });
  return {
    Storage: jest.fn().mockImplementation(() => ({
      bucket
    }))
  };
});

const DataPersistence = require("../src/main/dataPersistence");
const { FILE_NAMES } = require("../src/common/constants");

const createTempDir = async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "calendar-persistence-"));
  return dir;
};

describe("DataPersistence", () => {
  test("saves and loads data locally", async () => {
    const basePath = await createTempDir();
    const persistence = new DataPersistence({ basePath, autoSync: false });
    await persistence.init();
    const payload = { sample: true };
    await persistence.saveData(FILE_NAMES.EVENTS, payload, { sync: false });
    const loaded = await persistence.loadData(FILE_NAMES.EVENTS);
    expect(loaded).toEqual(payload);
  });
});
