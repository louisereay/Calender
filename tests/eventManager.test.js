const EventManager = require("../src/main/eventManager");

const sampleEvent = {
  title: "Meeting",
  description: "Project sync",
  date: "2025-11-03"
};

describe("EventManager", () => {
  test("adds event and returns id", () => {
    const manager = new EventManager();
    const id = manager.addEvent(sampleEvent.date, sampleEvent);
    expect(typeof id).toBe("string");
    const events = manager.getEvents(sampleEvent.date);
    expect(events).toHaveLength(1);
    expect(events[0].title).toBe("Meeting");
  });

  test("edits event", () => {
    const manager = new EventManager();
    const id = manager.addEvent(sampleEvent.date, sampleEvent);
    manager.editEvent(sampleEvent.date, id, { title: "Updated" });
    const [updated] = manager.getEvents(sampleEvent.date);
    expect(updated.title).toBe("Updated");
  });

  test("removes event", () => {
    const manager = new EventManager();
    const id = manager.addEvent(sampleEvent.date, sampleEvent);
    const result = manager.removeEvent(sampleEvent.date, id);
    expect(result).toBe(true);
    expect(manager.getEvents(sampleEvent.date)).toHaveLength(0);
  });

  test("validates event", () => {
    const manager = new EventManager();
    expect(() => manager.addEvent(sampleEvent.date, { ...sampleEvent, title: "" })).toThrow();
  });
});
