import { describe, expect, it } from "vitest";
import { isNewRecord, NEW_RECORD_SYS_ID, toRequestSysId } from "./sys-id";

describe("isNewRecord", () => {
	it("treats every new-record sentinel alike", () => {
		for (const sysId of [undefined, null, "", "-1"]) {
			expect(isNewRecord(sysId)).toBe(true);
			expect(toRequestSysId(sysId)).toBe(NEW_RECORD_SYS_ID);
		}
	});

	it("leaves a real sys_id alone", () => {
		expect(isNewRecord("abc")).toBe(false);
		expect(toRequestSysId("abc")).toBe("abc");
	});
});
