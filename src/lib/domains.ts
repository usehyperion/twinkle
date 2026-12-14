export interface DomainMeta {
	slug: string;
	title: string;
	blurb: string;
}

export const DOMAINS: DomainMeta[] = [
	{
		slug: "core",
		title: "Core",
		blurb: "Root operation types, scalars, pagination, and shared primitives.",
	},
	{
		slug: "ads",
		title: "Ads & sponsorships",
		blurb: "Ads, ad settings, the Bounty Board, boosts, and sponsored content.",
	},
	{
		slug: "bits",
		title: "Bits",
		blurb: "Bits, cheering, cheermotes, and Bits campaigns.",
	},
	{
		slug: "channels",
		title: "Channels",
		blurb: "Channel pages, roles, panels, teams, schedules, raids, and hosting.",
	},
	{
		slug: "channel-points",
		title: "Channel points",
		blurb: "Points, custom rewards, redemptions, predictions, and community goals.",
	},
	{
		slug: "chat",
		title: "Chat",
		blurb: "Chat rooms, sending messages, announcements, pins, colors, and reactions.",
	},
	{
		slug: "commerce",
		title: "Commerce",
		blurb: "Offers, purchases, checkout, payment methods, and wallets.",
	},
	{
		slug: "competitions",
		title: "Competitions",
		blurb: "Tournaments, lobbies, teams, players, and standings.",
	},
	{
		slug: "creator",
		title: "Creator tools",
		blurb: "Creator dashboard, activity feed, analytics, and Creator Camp.",
	},
	{
		slug: "discovery",
		title: "Discovery",
		blurb: "Search, directories, games, tags, shelves, and recommendations.",
	},
	{
		slug: "drops",
		title: "Drops",
		blurb: "Drop campaigns, rewards, claimables, and game keys.",
	},
	{
		slug: "emotes",
		title: "Emotes & badges",
		blurb: "Emotes, emote sets, badges, and badge flair.",
	},
	{
		slug: "engagement",
		title: "Engagement",
		blurb: "Polls, hype trains, celebrations, challenges, and leaderboards.",
	},
	{
		slug: "extensions",
		title: "Extensions",
		blurb: "Extension manifests, installation, configuration, and developer tooling.",
	},
	{
		slug: "moderation",
		title: "Moderation",
		blurb: "Bans, timeouts, AutoMod, blocked terms, unban requests, mod logs, and reports.",
	},
	{
		slug: "organizations",
		title: "Organizations",
		blurb: "Organizations, members, invites, and developer applications.",
	},
	{
		slug: "payouts",
		title: "Payouts",
		blurb: "Payout onboarding, tax interviews, and the Affiliate and Partner programs.",
	},
	{
		slug: "radio",
		title: "Radio",
		blurb: "Twitch Radio: stations, playlists, tracks, and what's playing.",
	},
	{
		slug: "social",
		title: "Social",
		blurb: "Follows, friends, whispers, blocks, presence, and feeds.",
	},
	{
		slug: "streams",
		title: "Streams",
		blurb: "Live broadcasts, ingest, playback tokens, squad streams, and multiview.",
	},
	{
		slug: "subscriptions",
		title: "Subscriptions",
		blurb: "Subscription products, gifts, Prime, and subscriber benefits.",
	},
	{
		slug: "users",
		title: "Users",
		blurb: "Accounts, profiles, settings, notifications, consent, and linked accounts.",
	},

	{
		slug: "video",
		title: "Video",
		blurb: "VODs, clips, highlights, collections, comments, and watch parties.",
	},
];

export const DOMAIN_BY_SLUG = new Map(DOMAINS.map((d) => [d.slug, d]));
