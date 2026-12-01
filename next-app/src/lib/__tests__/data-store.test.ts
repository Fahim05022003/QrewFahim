import { describe, expect, it } from "vitest";
import { DataStore } from "../data-store";
import { DEFAULT_DATA } from "../seed-data";

describe("DataStore business rules parity", () => {
  it("prevents Platform Owner from being assigned as Tenant Admin", () => {
    const store = new DataStore(undefined, DEFAULT_DATA);
    expect(() =>
      store.addTenantMember("ten_sst", { userId: "usr_sakib", tenantRole: "Tenant Admin" })
    ).toThrow(/Business Rule Violation/);
  });

  it("cascades office staff removal when removing a tenant member", () => {
    const store = new DataStore(undefined, DEFAULT_DATA);
    expect(store.getOfficeStaff("off_ctg_port").some((s) => s.userId === "usr_nusrat")).toBe(true);
    store.removeTenantMember("ten_sst", "usr_nusrat");
    expect(store.getOfficeStaff("off_ctg_port").some((s) => s.userId === "usr_nusrat")).toBe(false);
    expect(store.getTenantMembers("ten_sst").some((m) => m.userId === "usr_nusrat")).toBe(false);
  });
});
