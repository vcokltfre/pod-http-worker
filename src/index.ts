import getPronouns from 'podns';

type PoDRequest = {
	domain: string;
};

export default {
	async fetch(request, env, ctx): Promise<Response> {
		const json = await request.json();
		const domain = (json as PoDRequest).domain;

		const pronouns = await getPronouns(domain, false);

		console.log(`Fetched pronouns for ${domain}: ${pronouns}`);

		let exported = {
			any: false,
			pronouns: pronouns
				.filter((record) => record.type === 'pronouns')
				.map((rec) => {
					return {
						...rec.pronouns,
						tags: rec.tags,
					};
				}),
		};

		for (const record of pronouns) {
			if (record.type === 'comment-only') {
				continue;
			}

			if (record.type === 'none') {
				return new Response(
					JSON.stringify({
						none: true,
					}),
					{
						headers: { 'Content-Type': 'application/json' },
					},
				);
			}

			if (record.type === 'wildcard') {
				exported.any = true;
			}
		}

		return new Response(JSON.stringify(exported), {
			headers: { 'Content-Type': 'application/json' },
		});
	},
} satisfies ExportedHandler<Env>;
