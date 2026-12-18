import { beforeEach, describe, expect, it, vi } from "vitest";

const getBriefCandidates = vi.fn();
const track = vi.fn();

vi.mock("@/lib/data/freelancers", () => ({ getBriefCandidates }));
vi.mock("@/lib/consent/track", () => ({ trackIfAllowed: track }));

const { matchBrief } = await import("@/app/freelancerlar/projen/actions");

const BRIEF = "Kafemiz için sadakat uygulaması ve yeni logomuz lazım.";

beforeEach(() => {
  getBriefCandidates.mockReset().mockResolvedValue({ items: [], hasMore: false, featured: [] });
  track.mockReset().mockResolvedValue(undefined);
});

describe("matchBrief", () => {
  it("rejects a brief under 20 characters without searching", async () => {
    expect(await matchBrief({ brief: "a".repeat(19) })).toEqual({
      ok: false,
      error: "Projeni en az bir iki cümleyle anlat.",
    });
    expect(getBriefCandidates).not.toHaveBeenCalled();
  });

  it("analyzes the brief, searches, and tracks only counts", async () => {
    const r = await matchBrief({ brief: BRIEF });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.services).toEqual(expect.arrayContaining(["mobil_uygulama", "logo_tasarim"]));
    expect(r.title).toBe(BRIEF);
    expect(getBriefCandidates).toHaveBeenCalledWith(r.services, BRIEF, 1);
    expect(track).toHaveBeenCalledWith("brief_submitted", { services: r.services.length, source: "keywords" });
    expect(JSON.stringify(track.mock.calls)).not.toContain("Kafemiz");
  });

  it("uses given services as-is (catalog only) without analysis or tracking", async () => {
    const r = await matchBrief({ brief: BRIEF, services: ["seo", "uydurma"], page: 2 });
    expect(getBriefCandidates).toHaveBeenCalledWith(["seo"], BRIEF, 2);
    expect(track).not.toHaveBeenCalled();
    expect(r).toMatchObject({ ok: true, services: ["seo"], title: "" });
  });

  it("searches without a service filter when every chip is removed", async () => {
    const r = await matchBrief({ brief: BRIEF, services: [] });
    expect(getBriefCandidates).toHaveBeenCalledWith([], BRIEF, 1);
    expect(r.ok).toBe(true);
  });

  it("returns a readable error when the search fails", async () => {
    getBriefCandidates.mockRejectedValueOnce(new Error("db down"));
    expect(await matchBrief({ brief: BRIEF })).toEqual({
      ok: false,
      error: "Arama şu an yapılamadı, biraz sonra tekrar dene.",
    });
  });

  it("searches agencies separately and returns them apart from freelancers", async () => {
    getBriefCandidates.mockImplementation(async (_s, _b, _p, agency) => ({
      items: [{ publicId: agency ? "agen1" : "free1" }],
      hasMore: false,
      featured: [],
    }));
    const r = await matchBrief({ brief: BRIEF, services: ["seo"] });
    expect(getBriefCandidates).toHaveBeenCalledWith(["seo"], BRIEF, 1, true);
    expect(r).toMatchObject({
      ok: true,
      items: [{ publicId: "free1" }],
      agencies: [{ publicId: "agen1" }],
    });
  });

  it("does not search agencies again when loading more freelancers", async () => {
    await matchBrief({ brief: BRIEF, services: ["seo"], page: 2 });
    expect(getBriefCandidates).toHaveBeenCalledTimes(1);
  });
});
