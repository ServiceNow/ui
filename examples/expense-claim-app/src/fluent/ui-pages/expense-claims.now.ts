import "@servicenow/sdk/global";
import { UiPage } from "@servicenow/sdk/core";
import claimsPage from "../../client/index.html";

/**
 * The demo's single page. `direct: true` serves the React bundle without the
 * platform's classic chrome, so the library's own components are what you see.
 */
UiPage({
	$id: Now.ID["expense-claims-page"],
	endpoint: "x_1234_expense_claims.do",
	description: "Expense Claims — business rule and ACL outcomes demo",
	category: "general",
	html: claimsPage,
	direct: true,
});
