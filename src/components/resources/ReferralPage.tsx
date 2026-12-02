import React, { useCallback, useEffect, useState } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { apiFetch, getAuthToken, getInternshipPortalUrl, navigateToCrossDomain } from '../../lib/apiClient';
import {
  Award,
  ArrowLeft,
  BadgeCheck,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Crown,
  Flame,
  Gift,
  Instagram,
  Layers,
  Linkedin,
  Loader2,
  Lock,
  MessageCircle,
  Send,
  Share2,
  Sparkles,
  Store,
  Trophy,
  Upload,
  Users,
  Wallet,
  XCircle,
  Zap,
} from 'lucide-react';

type HubTab = 'overview' | 'referrals' | 'social' | 'wallet' | 'leaderboard';

const STEP_LABELS = [
  'Clicked',
  'Signed Up',
  'Applied',
  'Under Review',
  'Approved',
  'Started',
  'Completed',
  'Credited',
];

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

export const ReferralPage: React.FC = () => {
  const { currentUser, isAuthenticated, setCurrentView, showGlobalToast } = usePlatform();

  const [tab, setTab] = useState<HubTab>('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Filters & modes
  const [refFilter, setRefFilter] = useState<'all' | 'pending' | 'approved' | 'points_credited' | 'flagged'>('all');
  const [txFilter, setTxFilter] = useState<string>('all');
  const [lbMode, setLbMode] = useState<'all_time' | 'monthly'>('all_time');

  // Direct Invite state
  const [friendName, setFriendName] = useState('');
  const [friendEmail, setFriendEmail] = useState('');
  const [inviting, setInviting] = useState(false);

  // Social promo state
  const [liPostUrl, setLiPostUrl] = useState('');
  const [liNotes, setLiNotes] = useState('');
  const [submittingLi, setSubmittingLi] = useState(false);

  const [igPostUrl, setIgPostUrl] = useState('');
  const [igNotes, setIgNotes] = useState('');
  const [igFile, setIgFile] = useState<File | null>(null);
  const [igPreview, setIgPreview] = useState<string | null>(null);
  const [submittingIg, setSubmittingIg] = useState(false);

  const loadOverview = useCallback(async () => {
    const token = getAuthToken();
    if (!isAuthenticated || !token) {
      setLoading(false);
      setData(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch('/earn-learn/overview');
      setData(res);
    } catch (err: any) {
      setError(err?.message || 'Unable to load Earn & Learn Hub.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const copyValue = async (val: string, key: string, label: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      showGlobalToast(`${label} copied to clipboard!`);
      setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      showGlobalToast('Unable to copy to clipboard.');
    }
  };

  const handleSelectIgFile = (file: File | null) => {
    if (igPreview) {
      URL.revokeObjectURL(igPreview);
      setIgPreview(null);
    }
    if (!file) {
      setIgFile(null);
      return;
    }
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
    if (!allowed.includes(file.type.toLowerCase())) {
      showGlobalToast('Only PNG, JPG, or WEBP screenshots are allowed.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      showGlobalToast('Screenshot file must be 5MB or smaller.');
      return;
    }
    setIgFile(file);
    setIgPreview(URL.createObjectURL(file));
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendName.trim()) {
      showGlobalToast('Please enter your friend’s name.');
      return;
    }
    setInviting(true);
    try {
      await apiFetch('/earn-learn/invite', {
        method: 'POST',
        body: JSON.stringify({
          friendName: friendName.trim(),
          friendEmail: friendEmail.trim() || undefined,
          platform: 'course',
        }),
      });
      showGlobalToast(`Invite logged for ${friendName.trim()}! Share your referral link so they sign up with it.`);
      setFriendName('');
      setFriendEmail('');
    } catch (err: any) {
      showGlobalToast(err?.message || 'Could not record invite.');
    } finally {
      setInviting(false);
    }
  };

  const handleSubmitSocial = async (platform: 'linkedin' | 'instagram') => {
    if (platform === 'linkedin') {
      if (!liPostUrl.trim()) {
        showGlobalToast('Please paste your LinkedIn post URL.');
        return;
      }
      setSubmittingLi(true);
      try {
        await apiFetch('/earn-learn/social-promotions', {
          method: 'POST',
          body: JSON.stringify({
            platform: 'linkedin',
            postUrl: liPostUrl.trim(),
            captionNotes: liNotes.trim() || undefined,
          }),
        });
        showGlobalToast('LinkedIn post submitted for admin verification!');
        setLiPostUrl('');
        setLiNotes('');
        await loadOverview();
      } catch (err: any) {
        showGlobalToast(err?.message || 'Submission failed.');
      } finally {
        setSubmittingLi(false);
      }
      return;
    }

    if (!igPostUrl.trim() && !igFile) {
      showGlobalToast('Provide an Instagram post URL or upload a screenshot.');
      return;
    }

    setSubmittingIg(true);
    try {
      let screenshotUrl: string | undefined;
      if (igFile) {
        const token = getAuthToken();
        const uploadRes = await fetch(`${API_BASE}/storage/upload?bucket=social-screenshots`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/octet-stream',
            'x-bucket': 'social-screenshots',
            'x-filename': igFile.name,
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          credentials: 'include',
          body: igFile,
        });
        const uploadJson = await uploadRes.json().catch(() => ({}));
        if (!uploadRes.ok) {
          throw new Error(uploadJson.error || 'Screenshot upload failed');
        }
        screenshotUrl = uploadJson.url || uploadJson.path;
      }

      await apiFetch('/earn-learn/social-promotions', {
        method: 'POST',
        body: JSON.stringify({
          platform: 'instagram',
          postUrl: igPostUrl.trim() || undefined,
          screenshotUrl,
          captionNotes: igNotes.trim() || undefined,
        }),
      });
      showGlobalToast('Instagram promotion submitted for verification!');
      setIgPostUrl('');
      setIgNotes('');
      handleSelectIgFile(null);
      await loadOverview();
    } catch (err: any) {
      showGlobalToast(err?.message || 'Instagram submission failed.');
    } finally {
      setSubmittingIg(false);
    }
  };

  const siteOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://skyrovix.online';
  const internshipOrigin = getInternshipPortalUrl();

  if (!isAuthenticated || !getAuthToken()) {
    return (
      <div className="min-h-screen bg-[#FDFBF9] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto space-y-6">
          <button
            onClick={() => setCurrentView('home')}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-[#F95C4B] hover:text-[#F95C4B]"
          >
            <ArrowLeft size={14} /> Back to Home
          </button>

          <div className="rounded-3xl bg-gradient-to-br from-[#181619] via-[#241f29] to-[#07284a] text-white p-8 sm:p-10 shadow-xl space-y-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#F95C4B] text-white text-[11px] font-extrabold uppercase tracking-wider">
              <Sparkles size={13} /> Skyrovix Unified Earn &amp; Learn
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
              Refer Friends, Promote &amp; Unlock Up to 50% OFF
            </h1>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl">
              Your single Skyrovix wallet works across both <strong className="text-white">skyrovix.in</strong> (Internships) and <strong className="text-white">skyrovix.online</strong> (Courses). Sign in to access your personal referral code, track referrals in real time, submit LinkedIn &amp; Instagram promotions, and redeem real checkout vouchers.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <button
                onClick={() => setCurrentView('login')}
                className="cursor-pointer px-6 py-3 rounded-xl bg-[#F95C4B] hover:bg-[#e54b3a] text-white text-xs font-extrabold shadow-lg transition-all"
              >
                Sign In / Create Account to Start Earning
              </button>
              <button
                onClick={() => void navigateToCrossDomain(internshipOrigin, '/dashboard')}
                className="cursor-pointer px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/15"
              >
                Open Internship Portal
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FDFBF9] flex flex-col items-center justify-center py-24 gap-3">
        <Loader2 className="size-8 animate-spin text-[#F95C4B]" />
        <p className="text-xs font-bold text-slate-500">Syncing unified Earn &amp; Learn wallet...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#FDFBF9] py-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl border border-red-200 p-8 text-center space-y-3 shadow-xs">
          <XCircle className="size-10 text-red-500 mx-auto" />
          <h3 className="font-extrabold text-slate-900">Could Not Load Earn &amp; Learn</h3>
          <p className="text-xs text-slate-500">{error || 'Please try again.'}</p>
          <button
            onClick={() => void loadOverview()}
            className="cursor-pointer px-5 py-2.5 rounded-xl bg-[#F95C4B] text-white text-xs font-bold"
          >
            Retry Sync
          </button>
        </div>
      </div>
    );
  }

  const {
    settings,
    standardCode,
    highPoint50Code,
    highPointProgress,
    summary,
    referrals = [],
    socialCampaigns = [],
    socialPromotions = [],
    transactions = [],
    vouchers = [],
    discountTiers = [],
    achievementProgress = [],
    myRank = 1,
    leaderboard = [],
    leaderboardMonthly = [],
  } = data;

  const code = standardCode?.code || '';
  const courseReferralUrl = code ? `${siteOrigin}/?ref=${encodeURIComponent(code)}` : siteOrigin;
  const internshipReferralUrl = code ? `${internshipOrigin}/internship?ref=${encodeURIComponent(code)}` : `${internshipOrigin}/internship`;

  const liCampaign = socialCampaigns.find((c: any) => c.platform === 'linkedin');
  const igCampaign = socialCampaigns.find((c: any) => c.platform === 'instagram');
  const liPromo = socialPromotions.find((p: any) => p.platform === 'linkedin');
  const igPromo = socialPromotions.find((p: any) => p.platform === 'instagram');

  const liCampaignUrl = liCampaign?.tracking_slug
    ? `${siteOrigin}/?c=${encodeURIComponent(liCampaign.tracking_slug)}&platform=linkedin&ref=${encodeURIComponent(code)}`
    : courseReferralUrl;
  const igCampaignUrl = igCampaign?.tracking_slug
    ? `${siteOrigin}/?c=${encodeURIComponent(igCampaign.tracking_slug)}&platform=instagram&ref=${encodeURIComponent(code)}`
    : courseReferralUrl;

  const filteredReferrals = referrals.filter((r: any) => {
    if (refFilter === 'all') return true;
    if (refFilter === 'flagged') return ['flagged', 'rejected', 'duplicate_blocked'].includes(r.status);
    if (refFilter === 'approved') return ['approved', 'started', 'completed'].includes(r.status);
    if (refFilter === 'pending') return ['link_clicked', 'registered', 'internship_applied', 'under_review', 'clicked', 'signed_up', 'applied'].includes(r.status);
    return r.status === refFilter;
  });

  const filteredTransactions = transactions.filter((t: any) =>
    txFilter === 'all' ? true : String(t.tx_type || '').toLowerCase() === txFilter
  );

  const activeLeaderboard = lbMode === 'all_time' ? leaderboard : leaderboardMonthly;
  const earnedBadgesCount = achievementProgress.filter((b: any) => b.earned).length;

  return (
    <div className="min-h-screen bg-[#FDFBF9] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-orange-100">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentView('home')}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-[#F95C4B] hover:text-[#F95C4B] shadow-2xs"
            >
              <ArrowLeft size={14} /> Home
            </button>
            <div className="text-xs font-bold text-slate-500">
              Earn &amp; Learn / <span className="text-[#F95C4B]">Student Hub ({currentUser?.name})</span>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <button
              onClick={() => setCurrentView('rewards')}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold bg-[#F95C4B] text-white shadow-xs hover:bg-[#e54b3a]"
            >
              <Store size={13} /> Redeem in Rewards Store ({summary.availablePoints} pts)
            </button>
          </div>
        </div>

        {/* Hero Banner */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#181619] via-[#241f29] to-[#07284a] p-6 sm:p-8 text-white shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 relative z-10">
            <div className="space-y-2.5 max-w-2xl">
              <div className="flex flex-wrap gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-[#F95C4B] text-white text-[10px] font-extrabold uppercase tracking-wider">
                  Unified Cross-Platform Wallet
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/10 text-amber-300 border border-white/15 text-[10px] font-bold">
                  +{settings.referral_points_reward} pts / Referral
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/20 text-[10px] font-bold">
                  Rank #{myRank} · {earnedBadgesCount} Badges
                </span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Refer Classmates, Earn Real Points, Unlock 50% OFF
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Your points balance stays synchronized live across Courses (<strong className="text-white">skyrovix.online</strong>) and Internships (<strong className="text-white">skyrovix.in</strong>). Reach {highPointProgress?.threshold || 250} total earned points to unlock your VIP 50% checkout discount!
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3 shrink-0">
              {[
                { label: 'Available', value: `${summary.availablePoints} pts`, accent: 'text-emerald-300' },
                { label: 'Pending', value: `${summary.pendingPoints} pts`, accent: 'text-amber-300' },
                { label: 'Total Earned', value: `${summary.totalReferralPoints} pts`, accent: 'text-white' },
                { label: 'Qualified Joins', value: `${summary.successfulReferrals}`, accent: 'text-orange-300' },
              ].map((stat) => (
                <div key={stat.label} className="rounded-2xl bg-white/10 border border-white/15 px-4 py-3 backdrop-blur-xs">
                  <div className="text-[10px] uppercase font-bold tracking-wider text-slate-300">{stat.label}</div>
                  <div className={`text-lg font-black mt-0.5 ${stat.accent}`}>{stat.value}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
          {[
            { id: 'overview', label: 'Overview & Links', icon: Sparkles },
            { id: 'referrals', label: `Referrals (${referrals.length})`, icon: Users },
            { id: 'social', label: 'Social & Campaigns', icon: Share2 },
            { id: 'wallet', label: `Wallet & Vouchers (${vouchers.length})`, icon: Wallet },
            { id: 'leaderboard', label: 'Leaderboard & Badges', icon: Trophy },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id as HubTab)}
                className={`cursor-pointer inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-extrabold transition-all ${
                  tab === t.id
                    ? 'bg-[#F95C4B] text-white shadow-sm'
                    : 'bg-white text-slate-600 border border-slate-200 hover:text-slate-900'
                }`}
              >
                <Icon size={14} />
                {t.label}
              </button>
            );
          })}
        </div>

        {/* TAB: OVERVIEW */}
        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-5">
              {/* Referral Code & Cross-Domain Share */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#F95C4B]">
                      Official Attribution Code
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-900">Your Personal Referral Links</h2>
                  </div>
                  <span className="text-xs font-extrabold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {standardCode?.discount_pct || 10}% Friend Discount
                  </span>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700">Referral Code</label>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-orange-50/70 border border-orange-200 rounded-xl px-4 py-2.5 font-mono text-sm font-black text-[#F95C4B]">
                      {code || 'Provisioning...'}
                    </div>
                    <button
                      onClick={() => code && copyValue(code, 'code', 'Referral code')}
                      className="cursor-pointer px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-[#F95C4B] text-white text-xs font-bold inline-flex items-center gap-1.5"
                    >
                      {copiedKey === 'code' ? <Check size={14} /> : <Copy size={14} />}
                      {copiedKey === 'code' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700">Course Referral Link (skyrovix.online)</label>
                  <div className="flex items-center gap-2">
                    <input
                      readOnly
                      value={courseReferralUrl}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-700"
                    />
                    <button
                      onClick={() => copyValue(courseReferralUrl, 'courseUrl', 'Course link')}
                      className="cursor-pointer px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#F95C4B] text-xs font-bold text-slate-700"
                    >
                      {copiedKey === 'courseUrl' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700">Internship Referral Link (skyrovix.in)</label>
                  <div className="flex items-center gap-2">
                    <input
                      readOnly
                      value={internshipReferralUrl}
                      className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono text-slate-700"
                    />
                    <button
                      onClick={() => copyValue(internshipReferralUrl, 'internUrl', 'Internship link')}
                      className="cursor-pointer px-3.5 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#F95C4B] text-xs font-bold text-slate-700"
                    >
                      {copiedKey === 'internUrl' ? 'Copied' : 'Copy'}
                    </button>
                  </div>
                </div>

                <div className="pt-2 flex flex-wrap gap-2">
                  <a
                    href={`https://wa.me/?text=${encodeURIComponent(`Join Skyrovix with my code ${code} for ${standardCode?.discount_pct || 10}% OFF courses & internships: ${courseReferralUrl}`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold hover:bg-emerald-100"
                  >
                    <MessageCircle size={14} /> Share on WhatsApp
                  </a>
                  <a
                    href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(courseReferralUrl)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-xs font-bold hover:bg-blue-100"
                  >
                    <Linkedin size={14} /> Share on LinkedIn
                  </a>
                </div>
              </div>

              {/* VIP 50% High-Point Code Unlock */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-2xs">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                      <Crown size={16} className="text-amber-500" /> VIP 50% High-Point Unlock
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Earn {highPointProgress?.threshold || 250} total points across internships, courses &amp; socials to unlock your 50% VIP promo code.
                    </p>
                  </div>
                  <span className="font-black text-xs text-[#F95C4B]">
                    {highPointProgress?.current || 0} / {highPointProgress?.threshold || 250} pts
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#F95C4B] to-amber-500 transition-all"
                    style={{ width: `${highPointProgress?.pct || 0}%` }}
                  />
                </div>
                {highPoint50Code?.code ? (
                  <div className="flex items-center justify-between rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3">
                    <div>
                      <span className="text-[10px] font-extrabold uppercase text-emerald-700 block">Unlocked VIP 50% Code</span>
                      <span className="font-mono font-black text-sm text-emerald-900">{highPoint50Code.code}</span>
                    </div>
                    <button
                      onClick={() => copyValue(highPoint50Code.code, 'vip50', '50% VIP code')}
                      className="cursor-pointer px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                    >
                      {copiedKey === 'vip50' ? 'Copied' : 'Copy Code'}
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] font-semibold text-slate-500 flex items-center gap-1">
                    <Lock size={12} /> {Math.max(0, (highPointProgress?.threshold || 250) - (highPointProgress?.current || 0))} more points needed to unlock.
                  </p>
                )}
              </div>
            </div>

            {/* Direct Invite Logger */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xs">
                <div>
                  <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-600">
                    Direct Outreach
                  </span>
                  <h3 className="text-lg font-extrabold text-slate-900">Invite a Classmate</h3>
                  <p className="text-xs text-slate-500">
                    Record who you invited and send them your referral link. Points credit automatically once they complete a qualifying enrollment or internship action!
                  </p>
                </div>

                <form onSubmit={handleSendInvite} className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Friend’s Name *</label>
                    <input
                      type="text"
                      required
                      value={friendName}
                      onChange={(e) => setFriendName(e.target.value)}
                      placeholder="e.g. Karthik Raja"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Friend’s Email (optional)</label>
                    <input
                      type="email"
                      value={friendEmail}
                      onChange={(e) => setFriendEmail(e.target.value)}
                      placeholder="friend@gmail.com"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={inviting}
                    className="cursor-pointer w-full py-3 rounded-xl bg-slate-900 hover:bg-[#F95C4B] text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-all"
                  >
                    {inviting ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />}
                    Record Invite &amp; Copy Link
                  </button>
                </form>
              </div>

              {/* Discount Tiers Preview */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-2xs">
                <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-1.5">
                  <Layers size={15} className="text-amber-500" /> Loyalty Checkout Tiers
                </h3>
                <div className="space-y-2">
                  {discountTiers.map((tier: any) => {
                    const unlocked =
                      tier.isUnlocked ??
                      (summary.totalReferralPoints >= Number(tier.required_points || 0) &&
                        summary.successfulReferrals >= Number(tier.required_referrals || 0));
                    return (
                      <div key={tier.id} className="rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-2 flex items-center justify-between text-xs">
                        <div>
                          <div className="font-bold text-slate-800">{tier.name}</div>
                          <div className="text-[10px] text-slate-500">
                            {tier.required_points} pts &amp; {tier.required_referrals} refs
                          </div>
                        </div>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${unlocked ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'}`}>
                          {tier.discount_pct}% OFF {unlocked ? '· Ready' : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB: REFERRALS 8-STAGE TRACKING */}
        {tab === 'referrals' && (
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">8-Stage Referral Tracking</h2>
                <p className="text-xs text-slate-500">Real-time progress across course enrollments &amp; internship workflows</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'pending', label: 'Pending' },
                  { id: 'approved', label: 'In Progress / Approved' },
                  { id: 'points_credited', label: 'Credited' },
                  { id: 'flagged', label: 'Flagged' },
                ].map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setRefFilter(f.id as any)}
                    className={`cursor-pointer px-3 py-1 rounded-lg text-[11px] font-bold ${
                      refFilter === f.id ? 'bg-[#F95C4B] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredReferrals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 py-12 text-center space-y-2">
                <Users className="size-9 text-slate-300 mx-auto" />
                <p className="font-bold text-sm text-slate-800">No Referrals Found</p>
                <p className="text-xs text-slate-500">Share your referral link to track live joins across both platforms.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredReferrals.map((ref: any) => {
                  const step = Math.min(8, Math.max(1, Number(ref.progress_step || 1)));
                  const pct = ref.status === 'rejected' ? 0 : Math.round((step / 8) * 100);
                  return (
                    <div key={ref.id} className="rounded-2xl border border-slate-200 bg-slate-50/50 p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-extrabold text-sm text-slate-900">{ref.display_name || 'Referred Student'}</span>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white border border-slate-200 capitalize">
                              {ref.source_platform || 'course'}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold capitalize ${
                              ref.status === 'points_credited'
                                ? 'bg-emerald-100 text-emerald-700'
                                : ['flagged', 'rejected', 'duplicate_blocked'].includes(ref.status)
                                ? 'bg-red-100 text-red-700'
                                : 'bg-blue-100 text-blue-700'
                            }`}>
                              {String(ref.status).replace(/_/g, ' ')}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {new Date(ref.created_at).toLocaleDateString()} · {ref.applied_program || 'Course / Internship Account'}
                          </p>
                        </div>
                        <div className="flex gap-4 text-xs">
                          <div className="text-right">
                            <span className="block text-[10px] text-slate-400 uppercase font-bold">Earned</span>
                            <span className="font-black text-emerald-600">+{ref.points_earned || 0} pts</span>
                          </div>
                          <div className="text-right">
                            <span className="block text-[10px] text-slate-400 uppercase font-bold">Pending</span>
                            <span className="font-black text-amber-600">{ref.pending_points || 0} pts</span>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <div className="flex justify-between text-[11px] font-bold">
                          <span className="text-slate-600">Stage {step} / 8: {STEP_LABELS[step - 1]}</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full ${ref.status === 'rejected' ? 'bg-red-500' : 'bg-[#F95C4B]'}`}
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB: SOCIAL PROMOTIONS & ACQUISITION CAMPAIGNS */}
        {tab === 'social' && (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* LinkedIn */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                    <Linkedin size={17} className="text-blue-600" /> LinkedIn Post (+{settings.linkedin_post_reward_points} pts)
                  </h3>
                  {liPromo && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold capitalize bg-blue-50 text-blue-700">
                      {liPromo.status}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">Share your Skyrovix learning milestone mentioning @Skyrovix and submit your post URL.</p>
                {liPromo?.status === 'approved' ? (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-700">
                    Approved! +{liPromo.points_awarded} points credited to your wallet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    <input
                      value={liPostUrl}
                      onChange={(e) => setLiPostUrl(e.target.value)}
                      placeholder="https://www.linkedin.com/posts/..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                      disabled={liPromo?.status === 'pending'}
                    />
                    <input
                      value={liNotes}
                      onChange={(e) => setLiNotes(e.target.value)}
                      placeholder="Optional caption or note"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                      disabled={liPromo?.status === 'pending'}
                    />
                    <button
                      onClick={() => void handleSubmitSocial('linkedin')}
                      disabled={submittingLi || liPromo?.status === 'pending'}
                      className="cursor-pointer w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      {submittingLi ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                      {liPromo?.status === 'pending' ? 'Pending Admin Review' : 'Submit LinkedIn Post'}
                    </button>
                  </div>
                )}
              </div>

              {/* Instagram */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xs">
                <div className="flex items-center justify-between">
                  <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                    <Instagram size={17} className="text-pink-600" /> Instagram Story / Post (+{settings.instagram_post_reward_points} pts)
                  </h3>
                  {igPromo && (
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold capitalize bg-pink-50 text-pink-700">
                      {igPromo.status}
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500">Upload a PNG/JPG/WEBP screenshot (max 5MB) or paste your Instagram Reel/Post link.</p>
                {igPromo?.status === 'approved' ? (
                  <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs font-bold text-emerald-700">
                    Approved! +{igPromo.points_awarded} points credited to your wallet.
                  </div>
                ) : (
                  <div className="space-y-3">
                    <input
                      value={igPostUrl}
                      onChange={(e) => setIgPostUrl(e.target.value)}
                      placeholder="https://www.instagram.com/p/..."
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs"
                      disabled={igPromo?.status === 'pending'}
                    />
                    <label className="flex items-center gap-2 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-600 cursor-pointer hover:border-[#F95C4B]">
                      <Upload size={14} />
                      <span>{igFile ? igFile.name : 'Choose Screenshot (PNG, JPG, WEBP <= 5MB)'}</span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => handleSelectIgFile(e.target.files?.[0] || null)}
                        className="hidden"
                        disabled={igPromo?.status === 'pending'}
                      />
                    </label>
                    {igPreview && (
                      <img src={igPreview} alt="Instagram preview" className="h-16 w-16 rounded-xl object-cover border border-slate-200" />
                    )}
                    <button
                      onClick={() => void handleSubmitSocial('instagram')}
                      disabled={submittingIg || igPromo?.status === 'pending'}
                      className="cursor-pointer w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
                    >
                      {submittingIg ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
                      {igPromo?.status === 'pending' ? 'Pending Admin Review' : 'Submit Instagram Proof'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Acquisition Milestone Links (50 & 100 Joins) */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xs">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Social Acquisition Milestone Links (50 &amp; 100 Verified Joins)</h3>
                <p className="text-xs text-slate-500">Share dedicated LinkedIn and Instagram campaign links to unlock 50-join and 100-join bonus milestones.</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {[
                  { label: 'LinkedIn Campaign', url: liCampaignUrl, key: 'liCamp', stats: liCampaign },
                  { label: 'Instagram Campaign', url: igCampaignUrl, key: 'igCamp', stats: igCampaign },
                ].map((camp) => (
                  <div key={camp.key} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-extrabold text-slate-900">
                      <span>{camp.label}</span>
                      <span className="text-[#F95C4B]">{Number(camp.stats?.verified_joins || 0)} verified joins</span>
                    </div>
                    <div className="flex gap-2">
                      <input readOnly value={camp.url} className="flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 font-mono text-[11px]" />
                      <button
                        onClick={() => copyValue(camp.url, camp.key, camp.label)}
                        className="cursor-pointer px-3 py-1.5 rounded-lg bg-slate-900 text-white text-[11px] font-bold"
                      >
                        {copiedKey === camp.key ? 'Copied' : 'Copy'}
                      </button>
                    </div>
                    <div className="flex gap-4 text-[11px] text-slate-500 font-semibold">
                      <span>Clicks: {Number(camp.stats?.clicks || 0)}</span>
                      <span>Signups: {Number(camp.stats?.signups || 0)}</span>
                      <span>Bonus: +{Number(camp.stats?.bonus_points_earned || 0)} pts</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: WALLET & VOUCHERS */}
        {tab === 'wallet' && (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-sm text-slate-900">Your Reward Vouchers</h3>
                <button
                  onClick={() => setCurrentView('rewards')}
                  className="cursor-pointer text-xs font-extrabold text-[#F95C4B] hover:underline"
                >
                  Mint New →
                </button>
              </div>
              {vouchers.length === 0 ? (
                <p className="text-xs text-slate-500 py-6 text-center">No vouchers yet. Visit the Rewards Store to redeem points.</p>
              ) : (
                <div className="space-y-2.5">
                  {vouchers.map((vc: any) => (
                    <div key={vc.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-3 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 truncate">{vc.reward_title || 'Checkout Voucher'}</div>
                        <div className="font-mono font-black text-[#F95C4B]">{vc.voucher_code}</div>
                        <div className="text-[10px] text-slate-500">
                          {vc.discount_type === 'fixed_amount' || Number(vc.discount_amount || 0) > 0
                            ? `₹${Number(vc.discount_amount || 0)} OFF`
                            : `${Number(vc.discount_percent || 0)}% OFF`} · Expires {vc.expires_at ? new Date(vc.expires_at).toLocaleDateString() : 'Never'}
                        </div>
                      </div>
                      <div className="flex flex-col items-end gap-1.5">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold capitalize ${
                          vc.status === 'active' ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-200 text-slate-600'
                        }`}>
                          {vc.status}
                        </span>
                        <button
                          disabled={vc.status !== 'active'}
                          onClick={() => copyValue(vc.voucher_code, `v-${vc.id}`, 'Voucher')}
                          className="cursor-pointer text-[11px] font-bold text-slate-700 hover:text-[#F95C4B] disabled:opacity-40"
                        >
                          {copiedKey === `v-${vc.id}` ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-extrabold text-sm text-slate-900">Points Transaction History</h3>
                <div className="flex flex-wrap gap-1">
                  {['all', 'credit', 'pending', 'debit', 'reversal', 'adjustment'].map((f) => (
                    <button
                      key={f}
                      onClick={() => setTxFilter(f)}
                      className={`cursor-pointer px-2.5 py-1 rounded-lg text-[10px] font-bold capitalize ${
                        txFilter === f ? 'bg-[#F95C4B] text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
              {filteredTransactions.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">No matching points ledger entries.</p>
              ) : (
                <div className="space-y-2 max-h-96 overflow-y-auto pr-1">
                  {filteredTransactions.map((tx: any) => {
                    const isMinus = ['debit', 'reversal', 'expiry'].includes(String(tx.tx_type).toLowerCase());
                    return (
                      <div key={tx.id} className="rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <div className="font-bold text-slate-800 truncate">{tx.description}</div>
                          <div className="text-[10px] text-slate-500">
                            {new Date(tx.created_at).toLocaleString()} · {String(tx.source_type || '').replace(/_/g, ' ')} · <span className="uppercase font-bold">{tx.tx_type}</span>
                          </div>
                        </div>
                        <span className={`font-black shrink-0 ${isMinus ? 'text-red-600' : tx.tx_type === 'pending' ? 'text-amber-600' : 'text-emerald-600'}`}>
                          {isMinus ? '-' : '+'}{tx.points} pts
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB: LEADERBOARD & ACHIEVEMENT BADGES */}
        {tab === 'leaderboard' && (
          <div className="grid lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xs">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                    <Trophy size={16} className="text-amber-500" /> Top 10 Champions
                  </h3>
                  <p className="text-xs text-slate-500">Your live global rank: #{myRank}</p>
                </div>
                <div className="flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
                  <button
                    onClick={() => setLbMode('all_time')}
                    className={`cursor-pointer px-3 py-1 rounded-lg ${lbMode === 'all_time' ? 'bg-white shadow-2xs text-slate-900' : 'text-slate-500'}`}
                  >
                    All-Time
                  </button>
                  <button
                    onClick={() => setLbMode('monthly')}
                    className={`cursor-pointer px-3 py-1 rounded-lg ${lbMode === 'monthly' ? 'bg-white shadow-2xs text-slate-900' : 'text-slate-500'}`}
                  >
                    This Month
                  </button>
                </div>
              </div>
              {activeLeaderboard.length === 0 ? (
                <p className="text-xs text-slate-500 py-8 text-center">No champions recorded yet.</p>
              ) : (
                <div className="space-y-2">
                  {activeLeaderboard.map((row: any, idx: number) => {
                    const pts = lbMode === 'all_time' ? row.total_points : row.monthly_points;
                    const refs = lbMode === 'all_time' ? row.successful_referrals : row.monthly_referrals;
                    return (
                      <div key={idx} className={`rounded-2xl border px-3.5 py-2.5 flex items-center justify-between text-xs ${row.is_self ? 'border-[#F95C4B]/40 bg-orange-50/50' : 'border-slate-100 bg-slate-50/60'}`}>
                        <div className="flex items-center gap-3">
                          <span className={`size-7 rounded-lg flex items-center justify-center font-black ${idx === 0 ? 'bg-amber-400 text-amber-950' : idx === 1 ? 'bg-slate-300 text-slate-900' : idx === 2 ? 'bg-orange-300 text-orange-950' : 'bg-slate-200 text-slate-600'}`}>
                            {row.rank || idx + 1}
                          </span>
                          <div>
                            <div className="font-bold text-slate-900">{row.student_name} {row.is_self ? '(You)' : ''}</div>
                            <div className="text-[10px] text-slate-500">{refs || 0} qualified referrals</div>
                          </div>
                        </div>
                        <span className="font-black text-[#F95C4B]">{pts || 0} pts</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xs">
              <div>
                <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                  <Award size={16} className="text-purple-600" /> Achievement Badges
                </h3>
                <p className="text-xs text-slate-500">{earnedBadgesCount} of {achievementProgress.length || 7} unlocked</p>
              </div>
              <div className="space-y-2.5">
                {achievementProgress.map((b: any) => (
                  <div key={b.key} className={`rounded-2xl border p-3 space-y-1.5 ${b.earned ? 'border-amber-300 bg-amber-50/60' : 'border-slate-200 bg-slate-50/50'}`}>
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-extrabold text-slate-900 flex items-center gap-1">
                        {b.title}
                        {b.earned && <BadgeCheck size={14} className="text-emerald-600" />}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500">
                        {b.progress_current}/{b.progress_target} ({b.pct}%)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">{b.description}</p>
                    <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full ${b.earned ? 'bg-emerald-500' : 'bg-[#F95C4B]'}`}
                        style={{ width: `${Math.min(100, Number(b.pct || 0))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
