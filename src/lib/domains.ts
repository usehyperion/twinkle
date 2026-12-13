export interface DomainMeta {
	slug: string;
	title: string;
	blurb: string;
}

export const DOMAINS: DomainMeta[] = [
	{
		slug: "users",
		title: "Users",
		blurb: "Accounts, profiles, settings, notifications, consent, and linked accounts.",
	},
	{
		slug: "channels",
		title: "Channels",
		blurb: "Channel pages, roles, panels, teams, schedules, raids, and hosting.",
	},
	{
		slug: "streams",
		title: "Streams",
		blurb: "Live broadcasts, ingest, playback tokens, squad streams, and multiview.",
	},
	{
		slug: "chat",
		title: "Chat",
		blurb: "Chat rooms, sending messages, announcements, pins, colors, and reactions.",
	},
	{
		slug: "moderation",
		title: "Moderation",
		blurb: "Bans, timeouts, AutoMod, blocked terms, unban requests, mod logs, and reports.",
	},
	{
		slug: "emotes",
		title: "Emotes & badges",
		blurb: "Emotes, emote sets, badges, and badge flair.",
	},
	{
		slug: "social",
		title: "Social",
		blurb: "Follows, friends, whispers, blocks, presence, and feeds.",
	},
	{
		slug: "video",
		title: "Video",
		blurb: "VODs, clips, highlights, collections, comments, and watch parties.",
	},
	{
		slug: "discovery",
		title: "Discovery",
		blurb: "Search, directories, games, tags, shelves, and recommendations.",
	},
	{
		slug: "channel-points",
		title: "Channel points",
		blurb: "Points, custom rewards, redemptions, predictions, and community goals.",
	},
	{
		slug: "engagement",
		title: "Engagement",
		blurb: "Polls, hype trains, celebrations, challenges, and leaderboards.",
	},
	{
		slug: "subscriptions",
		title: "Subscriptions",
		blurb: "Subscription products, gifts, Prime, and subscriber benefits.",
	},
	{
		slug: "bits",
		title: "Bits",
		blurb: "Bits, cheering, cheermotes, and Bits campaigns.",
	},
	{
		slug: "commerce",
		title: "Commerce",
		blurb: "Offers, purchases, checkout, payment methods, and wallets.",
	},
	{
		slug: "payouts",
		title: "Payouts",
		blurb: "Payout onboarding, tax interviews, and the Affiliate and Partner programs.",
	},
	{
		slug: "ads",
		title: "Ads & sponsorships",
		blurb: "Ads, ad settings, the Bounty Board, boosts, and sponsored content.",
	},
	{
		slug: "drops",
		title: "Drops",
		blurb: "Drop campaigns, rewards, claimables, and game keys.",
	},
	{
		slug: "extensions",
		title: "Extensions",
		blurb: "Extension manifests, installation, configuration, and developer tooling.",
	},
	{
		slug: "creator",
		title: "Creator tools",
		blurb: "Creator dashboard, activity feed, analytics, and Creator Camp.",
	},
	{
		slug: "competitions",
		title: "Competitions",
		blurb: "Tournaments, lobbies, teams, players, and standings.",
	},
	{
		slug: "organizations",
		title: "Organizations",
		blurb: "Organizations, members, invites, and developer applications.",
	},
	{
		slug: "radio",
		title: "Radio",
		blurb: "Twitch Radio: stations, playlists, tracks, and what's playing.",
	},
	{
		slug: "core",
		title: "Core",
		blurb: "Root operation types, scalars, pagination, and shared primitives.",
	},
];

export const DOMAIN_BY_SLUG = new Map(DOMAINS.map((d) => [d.slug, d]));
