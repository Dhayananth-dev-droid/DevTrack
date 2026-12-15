import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  Heart,
  Info,
  Lightbulb,
  MessageCircle,
  PenLine,
  Send,
  Sparkles,
  Trophy,
  Users,
  X,
} from 'lucide-react'
import { communityService } from '../api/community'
import { Avatar } from '../components/Avatar'
import { BadgeMedal } from '../components/BadgeMedal'
import { DemoBadge } from '../components/DemoBadge'
import { EmptyState, ErrorState, LoadingState } from '../components/States'
import { useAuth } from '../context/AuthContext'
import { useDemo } from '../context/DemoContext'
import { useToast } from '../context/ToastContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { BADGES } from '../mocks/badges'
import type { CommunityAuthor, CommunityData, CommunityPost } from '../types'
import { cn } from '../utils/cn'
import { getCircleForXp, timeAgo } from '../utils/community'
import { PageHeader } from '../components/PageHeader'

const KIND_META: Record<CommunityPost['kind'], { label: string; classes: string }> = {
  reflection: { label: 'Reflection', classes: 'border-accent/25 bg-accent/10 text-accent-soft' },
  question: { label: 'Question', classes: 'border-sky-400/25 bg-sky-400/10 text-sky-300' },
  milestone: { label: 'Milestone', classes: 'border-mint/25 bg-mint/10 text-mint-soft' },
  achievement: { label: 'Achievement', classes: 'border-amber/25 bg-amber/10 text-amber-soft' },
}

const COMPOSER_KINDS: { id: CommunityPost['kind']; label: string }[] = [
  { id: 'reflection', label: 'Reflection' },
  { id: 'question', label: 'Question' },
  { id: 'milestone', label: 'Milestone' },
]

const TOPIC_OPTIONS = ['General', 'Arrays', 'Hashing', 'Recursion', 'Sliding Window', 'Consistency', 'Career']

const FALLBACK_AUTHOR: Omit<CommunityAuthor, 'handle'> = {
  displayName: 'DevTrack member',
  role: 'DevTrack practitioner',
  avatarTone: 'indigo',
  level: 1,
  xp: 0,
  circle: 'First steps',
}

function getAuthor(authors: Record<string, CommunityAuthor>, handle: string): CommunityAuthor {
  return authors[handle] ?? { handle, ...FALLBACK_AUTHOR, displayName: handle }
}

interface PostCardProps {
  post: CommunityPost
  authors: Record<string, CommunityAuthor>
  currentUserHandle: string
  commentsOpen: boolean
  commentDraft: string
  onToggleComments: () => void
  onLike: () => void
  onCommentDraftChange: (value: string) => void
  onAddComment: () => void
}

function PostCard({
  post,
  authors,
  currentUserHandle,
  commentsOpen,
  commentDraft,
  onToggleComments,
  onLike,
  onCommentDraftChange,
  onAddComment,
}: PostCardProps) {
  const author = getAuthor(authors, post.authorHandle)
  const isOwn = post.authorHandle === currentUserHandle
  const kind = KIND_META[post.kind]
  const achievement = post.achievement ? BADGES.find((badge) => badge.name === post.achievement) : undefined
  const commentsId = `comments-${post.id}`

  return (
    <article className="surface-card p-5 sm:p-6">
      <div className="flex items-start gap-3.5">
        <Link to={`/developers/${encodeURIComponent(author.handle)}`} aria-label={`View ${author.displayName}’s developer profile`} className="shrink-0 rounded-2xl">
          <Avatar name={author.displayName} tone={author.avatarTone} size="md" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <Link
              to={`/developers/${encodeURIComponent(author.handle)}`}
              className="font-display text-sm font-semibold text-white transition hover:text-accent-soft"
            >
              {author.displayName}
            </Link>
            {isOwn ? (
              <span className="rounded-full border border-accent/25 bg-accent/10 px-2 py-0.5 text-[10px] font-medium text-accent-soft">You</span>
            ) : null}
            <span className="text-[11px] text-gray-600">
              @{author.handle} · {timeAgo(post.createdAt)}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-gray-500">{author.role}</p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={cn('inline-flex items-center rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.08em]', kind.classes)}>
              {kind.label}
            </span>
            {post.topic ? <span className="chip">{post.topic}</span> : null}
          </div>

          {post.achievement ? (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-amber/20 bg-amber/[0.05] px-3.5 py-3">
              {achievement ? (
                <BadgeMedal icon={achievement.icon} earned size="sm" />
              ) : (
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-amber/25 bg-amber/10 text-amber-soft">
                  <Trophy className="h-4 w-4" aria-hidden="true" />
                </span>
              )}
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-amber-soft">Achievement shared</p>
                <p className="mt-0.5 text-sm font-semibold text-white">{post.achievement}</p>
              </div>
            </div>
          ) : null}

          <p className="mt-3 whitespace-pre-line text-sm leading-7 text-gray-300">{post.body}</p>

          <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-3.5">
            <button
              type="button"
              onClick={onLike}
              aria-pressed={post.likedByMe}
              aria-label={post.likedByMe ? `Unlike post, ${post.likes} likes` : `Like post, ${post.likes} likes`}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition',
                post.likedByMe ? 'bg-rose-400/10 text-rose-300' : 'text-gray-500 hover:bg-white/[0.05] hover:text-gray-200',
              )}
            >
              <Heart className={cn('h-3.5 w-3.5', post.likedByMe && 'fill-current')} aria-hidden="true" />
              {post.likes}
            </button>
            <button
              type="button"
              onClick={onToggleComments}
              aria-expanded={commentsOpen}
              aria-controls={commentsId}
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-500 transition hover:bg-white/[0.05] hover:text-gray-200"
            >
              <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
              {post.comments.length} {post.comments.length === 1 ? 'comment' : 'comments'}
            </button>
            <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.08em] text-gray-600">Prototype · local</span>
          </div>

          {commentsOpen ? (
            <div id={commentsId} className="mt-3 border-t border-white/[0.06] pt-3.5">
              {post.comments.length === 0 ? (
                <p className="text-xs leading-relaxed text-gray-500">No comments yet. A kind, specific reply is a good first one.</p>
              ) : (
                <ul className="space-y-2.5">
                  {post.comments.map((comment) => {
                    const commentAuthor = getAuthor(authors, comment.authorHandle)
                    return (
                      <li key={comment.id} className="flex items-start gap-2.5">
                        <Avatar name={commentAuthor.displayName} tone={commentAuthor.avatarTone} size="xs" />
                        <div className="min-w-0 flex-1 rounded-xl border border-white/[0.06] bg-ink-900/50 px-3 py-2.5">
                          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <Link
                              to={`/developers/${encodeURIComponent(commentAuthor.handle)}`}
                              className="text-xs font-semibold text-gray-200 transition hover:text-accent-soft"
                            >
                              {commentAuthor.displayName}
                            </Link>
                            {comment.authorHandle === currentUserHandle ? (
                              <span className="text-[10px] text-accent-soft">You</span>
                            ) : null}
                            <span className="text-[10px] text-gray-600">{timeAgo(comment.createdAt)}</span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-gray-400">{comment.body}</p>
                        </div>
                      </li>
                    )
                  })}
                </ul>
              )}

              <form
                onSubmit={(event) => {
                  event.preventDefault()
                  onAddComment()
                }}
                className="mt-3 flex items-center gap-2"
              >
                <label htmlFor={`comment-input-${post.id}`} className="sr-only">
                  Add a comment to this post
                </label>
                <input
                  id={`comment-input-${post.id}`}
                  type="text"
                  value={commentDraft}
                  onChange={(event) => onCommentDraftChange(event.target.value)}
                  placeholder={`Reply as @${currentUserHandle}…`}
                  maxLength={300}
                  className="field-input py-2 text-xs"
                  autoComplete="off"
                />
                <button
                  type="submit"
                  disabled={!commentDraft.trim()}
                  className="btn-secondary h-[38px] w-[38px] shrink-0 px-0"
                  aria-label="Post comment"
                >
                  <Send className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </form>
              <p className="mt-2 text-[10px] leading-relaxed text-gray-600">
                Prototype: comments and likes stay in this browser tab and reset on refresh.
              </p>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export function CommunityPage() {
  useDocumentTitle('Community')
  const { user } = useAuth()
  const { state, level, earnedAchievements } = useDemo()
  const toast = useToast()
  const composerRef = useRef<HTMLTextAreaElement>(null)

  const [data, setData] = useState<CommunityData | null>(null)
  const [posts, setPosts] = useState<CommunityPost[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [kind, setKind] = useState<CommunityPost['kind']>('reflection')
  const [topic, setTopic] = useState('')
  const [body, setBody] = useState('')
  const [shareOpen, setShareOpen] = useState(false)
  const [selectedBadgeId, setSelectedBadgeId] = useState('')
  const [shareCaption, setShareCaption] = useState('')
  const [openComments, setOpenComments] = useState<Record<string, boolean>>({})
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})

  const currentUserHandle = user?.username ?? 'you'

  const loadCommunity = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const next = await communityService.getCommunityData()
      setData(next)
      setPosts(next.posts)
    } catch {
      setError('The demo community feed could not be loaded. Check that the app is running, then try again.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadCommunity()
  }, [loadCommunity])

  const authors = useMemo<Record<string, CommunityAuthor>>(() => {
    const base = data?.authors ?? {}
    if (!user) return base
    const ownAuthor: CommunityAuthor = {
      handle: user.username,
      displayName: user.username,
      role: 'DevTrack practitioner · community prototype',
      avatarTone: 'indigo',
      level: level.level,
      xp: state.xp,
      circle: getCircleForXp(state.xp),
    }
    return { ...base, [user.username]: ownAuthor }
  }, [data, level.level, state.xp, user])

  if (isLoading) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Community"
          title="Learn in public, kindly."
          description="Share a reflection, celebrate an achievement, or ask about an approach. The feed is a clearly labeled prototype."
          badges={
            <>
              <DemoBadge />
              <DemoBadge kind="prototype" />
            </>
          }
        />
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-5">
            <LoadingState label="Opening the sample feed…" className="min-h-[180px]" />
            <LoadingState label="Loading sample reflections…" className="min-h-[260px]" />
          </div>
          <LoadingState label="Loading community pulse…" className="min-h-[240px]" />
        </div>
      </div>
    )
  }

  if (error || !data) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow="Community"
          title="Learn in public, kindly."
          description="Share a reflection, celebrate an achievement, or ask about an approach. The feed is a clearly labeled prototype."
          badges={
            <>
              <DemoBadge />
              <DemoBadge kind="prototype" />
            </>
          }
        />
        <ErrorState title="Community feed did not load" message={error ?? 'No demo community data is available.'} onRetry={() => void loadCommunity()} />
      </div>
    )
  }

  const pulseItems = [
    { label: 'Reflections shared this week', value: data.pulse.weeklyReflections },
    { label: 'Achievements celebrated', value: data.pulse.achievementsShared },
    { label: 'Questions answered', value: data.pulse.questionsAnswered },
    { label: 'Practitioners active', value: data.pulse.activePractitioners },
  ]

  const focusComposer = () => {
    composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    composerRef.current?.focus({ preventScroll: true })
  }

  const handleCreatePost = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const text = body.trim()
    if (text.length < 12) return
    const newPost: CommunityPost = {
      id: `post-local-${Date.now()}`,
      authorHandle: currentUserHandle,
      createdAt: new Date().toISOString(),
      kind,
      body: text,
      topic: topic || undefined,
      likes: 0,
      likedByMe: false,
      comments: [],
    }
    setPosts((previous) => [newPost, ...previous])
    setBody('')
    toast.success('Post added locally', 'It appears at the top of this prototype feed. Nothing was sent to a server.')
  }

  const openSharePanel = () => {
    if (shareOpen) {
      setShareOpen(false)
      return
    }
    setSelectedBadgeId(earnedAchievements[0]?.id ?? '')
    setShareCaption('')
    setShareOpen(true)
  }

  const handleShareAchievement = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const badge = earnedAchievements.find((item) => item.id === selectedBadgeId)
    const caption = shareCaption.trim()
    if (!badge || caption.length < 8) return
    const newPost: CommunityPost = {
      id: `post-local-${Date.now()}`,
      authorHandle: currentUserHandle,
      createdAt: new Date().toISOString(),
      kind: 'achievement',
      achievement: badge.name,
      body: caption,
      likes: 0,
      likedByMe: false,
      comments: [],
    }
    setPosts((previous) => [newPost, ...previous])
    setShareOpen(false)
    setShareCaption('')
    toast.success('Achievement shared locally', `${badge.name} is at the top of this prototype feed. It is not sent to a server.`)
  }

  const toggleLike = (postId: string) => {
    setPosts((previous) =>
      previous.map((post) =>
        post.id === postId
          ? { ...post, likedByMe: !post.likedByMe, likes: post.likes + (post.likedByMe ? -1 : 1) }
          : post,
      ),
    )
  }

  const toggleComments = (postId: string) => {
    setOpenComments((previous) => ({ ...previous, [postId]: !previous[postId] }))
  }

  const addComment = (postId: string) => {
    const text = (commentDrafts[postId] ?? '').trim()
    if (!text) return
    setPosts((previous) =>
      previous.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [
                ...post.comments,
                {
                  id: `comment-local-${Date.now()}`,
                  authorHandle: currentUserHandle,
                  body: text,
                  createdAt: new Date().toISOString(),
                },
              ],
            }
          : post,
      ),
    )
    setCommentDrafts((previous) => ({ ...previous, [postId]: '' }))
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Community"
        title="Learn in public, kindly."
        description="Share a reflection, celebrate an achievement, or ask about an approach. The prototype feed keeps interactions in this browser only."
        badges={
          <>
            <DemoBadge />
            <DemoBadge kind="prototype" />
          </>
        }
        actions={
          <button type="button" onClick={openSharePanel} className="btn-primary" aria-expanded={shareOpen}>
            {shareOpen ? <X className="h-4 w-4" aria-hidden="true" /> : <Trophy className="h-4 w-4" aria-hidden="true" />}
            {shareOpen ? 'Close achievement form' : 'Share an achievement'}
          </button>
        }
      />

      {/* Honest prototype note */}
      <div className="flex items-start gap-3 rounded-2xl border border-amber/20 bg-amber/[0.045] px-4 py-3.5 sm:px-5">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-soft" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-gray-300 sm:text-sm">
          <span className="font-semibold text-white">Prototype preview. </span>
          Sample people, posts, likes, comments, and pulse numbers are demo data. New posts and reactions you add stay in this tab only
          and reset on refresh. Nothing here is real community activity.
        </p>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* Feed column */}
        <div className="min-w-0 space-y-5">
          {/* Composer */}
          <section className="surface-card p-5 sm:p-6" aria-labelledby="composer-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="composer-heading" className="flex items-center gap-2 font-display text-base font-semibold text-white">
                <PenLine className="h-4 w-4 text-accent-soft" aria-hidden="true" />
                Share something useful
              </h2>
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">Posting as @{currentUserHandle}</span>
            </div>

            <form onSubmit={handleCreatePost} className="mt-4">
              <fieldset>
                <legend className="field-label">What kind of post?</legend>
                <div className="flex flex-wrap gap-2">
                  {COMPOSER_KINDS.map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      aria-pressed={kind === option.id}
                      onClick={() => setKind(option.id)}
                      className={cn(
                        'rounded-full border px-3 py-1.5 text-xs font-medium transition',
                        kind === option.id
                          ? 'border-accent/40 bg-accent/[0.12] text-white'
                          : 'border-white/10 bg-white/[0.03] text-gray-400 hover:border-white/20 hover:text-gray-200',
                      )}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </fieldset>

              <div className="mt-3">
                <label htmlFor="community-post-body" className="sr-only">
                  Post content
                </label>
                <textarea
                  ref={composerRef}
                  id="community-post-body"
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                  rows={3}
                  maxLength={600}
                  placeholder="A reflection, a question about an approach, or a small milestone…"
                  className="field-input resize-y scroll-mt-28 leading-relaxed"
                />
              </div>

              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="w-full sm:max-w-[200px]">
                  <label htmlFor="community-post-topic" className="field-label text-xs">
                    Topic <span className="font-normal text-gray-500">(optional)</span>
                  </label>
                  <select
                    id="community-post-topic"
                    value={topic}
                    onChange={(event) => setTopic(event.target.value)}
                    className="field-input py-2.5 text-xs"
                  >
                    <option value="">No specific topic</option>
                    {TOPIC_OPTIONS.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="text-[11px] text-gray-600">{body.trim().length}/12 min</span>
                  <button type="submit" disabled={body.trim().length < 12} className="btn-primary px-4 py-2.5 text-xs">
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    Add to feed
                  </button>
                </div>
              </div>
              <p className="mt-2 text-[11px] leading-relaxed text-gray-600">
                Be specific and kind. Critique the idea, not the person. Prototype posts are not saved.
              </p>
            </form>
          </section>

          {/* Share achievement form */}
          {shareOpen ? (
            <section className="surface-card border-amber/20 p-5 sm:p-6" aria-labelledby="share-achievement-heading">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 id="share-achievement-heading" className="flex items-center gap-2 font-display text-base font-semibold text-white">
                    <Trophy className="h-4 w-4 text-amber-soft" aria-hidden="true" />
                    Share an achievement
                  </h2>
                  <p className="mt-1 text-xs leading-relaxed text-gray-500">
                    Only badges earned in your demo workspace appear here. Sharing adds a local prototype post.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShareOpen(false)}
                  className="rounded-lg p-2 text-gray-500 transition hover:bg-white/[0.06] hover:text-white"
                  aria-label="Close achievement form"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              {earnedAchievements.length === 0 ? (
                <p className="mt-4 rounded-xl border border-white/[0.07] bg-ink-900/50 p-4 text-sm leading-relaxed text-gray-400">
                  No badges earned yet. Complete a quest reflection or a short review, then come back to share it.
                </p>
              ) : (
                <form onSubmit={handleShareAchievement} className="mt-4 space-y-3.5">
                  <div>
                    <label htmlFor="share-badge" className="field-label">
                      Badge
                    </label>
                    <select
                      id="share-badge"
                      value={selectedBadgeId}
                      onChange={(event) => setSelectedBadgeId(event.target.value)}
                      className="field-input"
                    >
                      {earnedAchievements.map((badge) => (
                        <option key={badge.id} value={badge.id}>
                          {badge.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="share-caption" className="field-label">
                      Caption
                    </label>
                    <textarea
                      id="share-caption"
                      value={shareCaption}
                      onChange={(event) => setShareCaption(event.target.value)}
                      rows={3}
                      maxLength={400}
                      placeholder="What did earning this badge teach you?"
                      className="field-input resize-y leading-relaxed"
                    />
                    <p className="mt-1.5 text-[11px] text-gray-600">{shareCaption.trim().length}/8 characters minimum</p>
                  </div>
                  <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
                    <button type="button" onClick={() => setShareOpen(false)} className="btn-ghost justify-center">
                      Cancel
                    </button>
                    <button type="submit" disabled={shareCaption.trim().length < 8 || !selectedBadgeId} className="btn-primary justify-center">
                      <Send className="h-3.5 w-3.5" aria-hidden="true" />
                      Share locally
                    </button>
                  </div>
                </form>
              )}
            </section>
          ) : null}

          {/* Feed */}
          <section aria-labelledby="feed-heading">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 id="feed-heading" className="font-display text-lg font-semibold text-white">
                Community feed
              </h2>
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-gray-500">Sample posts + your local additions</p>
            </div>

            {posts.length === 0 ? (
              <EmptyState
                icon={Users}
                title="The feed is quiet"
                description="Start with a short reflection about something you tried today. It does not need to be a success story."
                action={
                  <button type="button" onClick={focusComposer} className="btn-primary">
                    Write a post
                  </button>
                }
              />
            ) : (
              <div className="space-y-4">
                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    authors={authors}
                    currentUserHandle={currentUserHandle}
                    commentsOpen={Boolean(openComments[post.id])}
                    commentDraft={commentDrafts[post.id] ?? ''}
                    onToggleComments={() => toggleComments(post.id)}
                    onLike={() => toggleLike(post.id)}
                    onCommentDraftChange={(value) => setCommentDrafts((previous) => ({ ...previous, [post.id]: value }))}
                    onAddComment={() => addComment(post.id)}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-5 xl:sticky xl:top-20">
          <section className="surface-card p-5" aria-labelledby="pulse-heading">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="pulse-heading" className="font-display text-base font-semibold text-white">
                Community pulse
              </h2>
              <DemoBadge label="Sample" />
            </div>
            <p className="mt-1 text-xs leading-relaxed text-gray-500">Illustrative weekly numbers, not live analytics.</p>
            <dl className="mt-4 grid grid-cols-2 gap-2.5">
              {pulseItems.map((item) => (
                <div key={item.label} className="rounded-xl border border-white/[0.06] bg-ink-900/50 p-3.5">
                  <dt className="text-[11px] leading-snug text-gray-500">{item.label}</dt>
                  <dd className="mt-1.5 font-display text-2xl font-bold text-white">{item.value}</dd>
                </div>
              ))}
            </dl>
          </section>

          <section className="surface-card p-5" aria-labelledby="prompt-heading">
            <p className="eyebrow">Weekly prompt</p>
            <h2 id="prompt-heading" className="mt-2 font-display text-base font-semibold text-white">
              {data.weeklyPrompt.title}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-gray-300">“{data.weeklyPrompt.body}”</p>
            <button
              type="button"
              onClick={() => {
                setKind('reflection')
                setTopic('General')
                focusComposer()
              }}
              className="btn-secondary mt-4 w-full text-xs"
            >
              <PenLine className="h-3.5 w-3.5" aria-hidden="true" />
              Write a reflection
            </button>
          </section>

          <section className="surface-card p-5" aria-labelledby="circles-heading">
            <h2 id="circles-heading" className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <Lightbulb className="h-4 w-4 text-amber-soft" aria-hidden="true" />
              A fairer kind of board
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-gray-400">
              The community leaderboard compares people only inside their own circle, by one chosen metric at a time. Beginners never
              compete with veterans for the same rank.
            </p>
            <Link to="/leaderboard" className="btn-secondary mt-4 w-full text-xs">
              Open Momentum Circles
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </section>

          <section className="surface-card p-5" aria-labelledby="kind-heading">
            <h2 id="kind-heading" className="flex items-center gap-2 font-display text-base font-semibold text-white">
              <Sparkles className="h-4 w-4 text-accent-soft" aria-hidden="true" />
              What belongs here
            </h2>
            <ul className="mt-3 space-y-2.5 text-xs leading-relaxed text-gray-400">
              <li>Reflections on what changed between attempts.</li>
              <li>Questions about trade-offs, not just “is this correct?”.</li>
              <li>Small milestones that took real effort.</li>
              <li>Kind, specific replies that help someone think.</li>
            </ul>
          </section>
        </aside>
      </div>
    </div>
  )
}
