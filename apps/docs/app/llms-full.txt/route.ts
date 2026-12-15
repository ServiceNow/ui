import { serveLlms } from "@/lib/llms-response";

export const revalidate = false;
export const dynamic = "force-static";

export async function GET() {
	return (
		(await serveLlms("/llms-full.txt")) ??
		new Response("Not found", { status: 404 })
	);
}
