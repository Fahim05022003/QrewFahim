import { describe, expect, it } from "vitest";
import { mapHashToPath, parseRouteFromPathname } from "../routes";

describe("routes parsing and hash mapping", () => {
  it("parses root and landing routes", () => {
    expect(parseRouteFromPathname("/").workspace).toBe("landing");
    expect(parseRouteFromPathname("/").isLanding).toBe(true);
    expect(parseRouteFromPathname("/tenant-landing/ten_sst")).toMatchObject({
      workspace: "tenant-landing",
      isLanding: true,
      tenantId: "ten_sst",
    });
  });

  it("parses ui-components overview and table routes", () => {
    expect(parseRouteFromPathname("/ui-components/overview")).toMatchObject({
      workspace: "ui-components",
      view: "overview",
      isLanding: false,
    });
    expect(parseRouteFromPathname("/ui-components/table")).toMatchObject({
      workspace: "ui-components",
      view: "table",
      isLanding: false,
    });
  });

  it("maps legacy hash routes cleanly", () => {
    expect(mapHashToPath("#ui-components/overview")).toBe("/ui-components/overview");
    expect(mapHashToPath("#ui-components/table")).toBe("/ui-components/table");
    expect(mapHashToPath("#platform/tenants")).toBe("/platform/tenants");
    expect(mapHashToPath("#tenant/overview?id=ten_sst")).toBe("/tenant/overview?id=ten_sst");
    expect(mapHashToPath("#office/dashboard?tenantId=ten_sst&officeId=off_ctg_port")).toBe(
      "/office/dashboard?tenantId=ten_sst&officeId=off_ctg_port"
    );
  });
});
