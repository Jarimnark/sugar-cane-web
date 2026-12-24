export interface User {
  id: string;
  email: string;
  display_name: string;
  bio?: string;
  photo_url?: string;
  email_verified: boolean;
  created_at: string;
}

export type PlayStyleSlug =
  "casual" | "co-op" | "pvp" | "pve" | "story-driven" | "fast-reflex" | "brain";

export type PlayerCountSlug =
  "single-player" | "local-2p" | "online-multiplayer";

export interface Game {
  id: string;
  owner_id: string;
  slug: string;
  name: string;
  dev?: string;
  pitch: string;
  description: string;
  link_web?: string;
  link_android?: string;
  link_ios?: string;
  bg?: string;
  banner?: string;
  play_styles?: OptionItem[];
  players: string;
  tags: string[];
  genres?: OptionItem[];
  platforms?: OptionItem[];
  video_links?: string[];
  screenshots?: string[];
  /** The API says "drafted"; the UI calls it Draft. Use isPublished(). */
  status: "drafted" | "published";
  like_count: number;
  visit_count: number;
  badge?: string;
  created_at: string;
  updated_at?: string;
  /** Game page only: display name for `players`. */
  players_label?: string;
  /** Game page only: the developer's public profile. */
  owner?: { id: string; display_name: string; photo_url?: string };
  /** Only sent to a logged-in viewer. */
  liked?: boolean;
  saved?: boolean;
  /** @deprecated legacy pages only; use `saved`. */
  in_my_list?: boolean;
}

export interface OptionItem {
  id: string;
  name: string;
  slug: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  game_count: number;
}

/** GET /user/:id: a developer's public page. */
export interface DeveloperProfile {
  id: string;
  display_name: string;
  bio?: string;
  photo_url?: string;
  games: Game[];
}

export interface MasterOption {
  genres: OptionItem[];
  platforms: OptionItem[];
  play_styles: OptionItem[];
  player_counts: OptionItem[];
}

/** Browse filter options with published-game counts. */
export interface CategoryDetailResponse {
  genres: CategoryItem[];
  platforms: CategoryItem[];
  play_styles: CategoryItem[];
  players: CategoryItem[];
}

export type GameSort = "popular" | "most_liked" | "newest";

/** Browse query. Filters take option slugs: any value within a filter, all filters together. */
export interface GameListFilter {
  sort?: GameSort;
  genres?: string[];
  platforms?: string[];
  play_styles?: string[];
  players?: string[];
  tag?: string;
  q?: string;
  page?: number;
  limit?: number;
}

export interface GameListResponse {
  /** Every match, not just this page. */
  total: number;
  items: Game[];
}

export interface HomeResponse {
  /** Views in the last 7 days; #1 is the Home hero. */
  trending: Game[];
  most_liked: Game[];
  new: Game[];
}

export interface SuggestItem {
  id: string;
  slug: string;
  name: string;
  dev: string;
  banner: string;
  genre: string;
}

export type SuggestResponse = SuggestItem[];

/** The API logs these in game_events; repeats by one viewer within 30 min count once. */
export type GameEventType = "view" | "play";

export type MyGame = Game;

export interface CreateGamePayload {
  id?: string;
  slug: string;
  name: string;
  dev?: string;
  pitch: string;
  description: string;
  link_web?: string;
  link_android?: string;
  link_ios?: string;
  bg?: string;
  banner?: string;
  play_style_ids?: string[];
  players: string;
  tags?: string[];
  genre_ids?: string[];
  platform_ids?: string[];
  video_links?: string[];
  screenshots?: string[];
}

export interface UpdateProfilePayload {
  display_name: string;
  bio?: string;
}

export interface CreateProfilePayload {
  display_name: string;
  bio?: string;
}

export type OAuthProvider = "google" | "facebook" | "discord";

export interface OAuthProvidersResponse {
  providers: OAuthProvider[];
}

export interface ConnectionStatus {
  provider: OAuthProvider;
  linked: boolean;
  linked_at?: string;
}

export interface SessionListItem {
  id: string;
  user_agent?: string;
  ip_address?: string;
  created_at: string;
  last_used_at: string;
  expires_at: string;
  is_current: boolean;
}

export interface SessionsSummary {
  count: number;
  current_session_id: string;
  sessions: SessionListItem[];
}

export type CommentSort = "newest" | "top";

export interface GameComment {
  id: string;
  game_id: string;
  user_id: string;
  author_name: string;
  author_photo_url: string;
  is_developer: boolean;
  is_own: boolean;
  anonymous: boolean;
  content: string;
  like_count: number;
  liked: boolean;
  created_at: string;
}

export interface CommentListResponse {
  count: number;
  items: GameComment[];
}

export type FeedbackKind = "idea" | "listing";

export interface FeedbackPayload {
  kind: FeedbackKind;
  message: string;
  /** Required for "listing" so the team can reply. */
  contact?: string;
  /** Path the form was sent from. */
  page?: string;
}

export interface CreateCommentPayload {
  content: string;
  anonymous: boolean;
}
