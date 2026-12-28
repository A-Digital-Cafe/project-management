import { describe, expect, test } from "bun:test";
import { issueCommentsChecker } from "../permissions/issueComments.ts";
import { issueAttachmentsChecker } from "../permissions/issueAttachments.ts";

/** Atacante dueño de su propio proyecto, operando con su propio issue en la URL. */
const ctx = {
	userId: "mallory",
	tokenOrgId: null,
	project: { id: "p1", ownerId: "mallory", orgId: null, visibility: "private", memberUserIds: [], memberGroupIds: [] },
	issue: { id: "own-issue", reporterId: "mallory" },
	pmCtx: { groupIds: [], isGlobalAdmin: false, hasGlobalPMWrite: false },
} as never;

const comment = (targetId: string) => ({ targetType: "pm-issue", targetId, authorId: "bob" }) as never;
const attachment = (ownerId: string) => ({ ownerId, uploadedBy: "bob" }) as never;

describe("comentarios y adjuntos quedan atados al issue autorizado", () => {
	for (const action of ["edit", "delete", "react"] as const) {
		test(`comentario de otro issue: ${action} rechazado`, async () => {
			expect(await issueCommentsChecker(action, ctx, comment("victim-issue"))).toBe(false);
		});
	}

	for (const action of ["read", "upload", "delete"] as const) {
		test(`adjunto de otro issue: ${action} rechazado`, async () => {
			expect(await issueAttachmentsChecker(action, ctx, attachment("victim-issue"))).toBe(false);
		});
	}

	test("sobre el propio issue se sigue pudiendo moderar", async () => {
		expect(await issueCommentsChecker("delete", ctx, comment("own-issue"))).toBe(true);
		expect(await issueAttachmentsChecker("delete", ctx, attachment("own-issue"))).toBe(true);
	});
});
