import React, { useCallback, useEffect, useState } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { apiFetch, getAuthToken } from '../../lib/apiClient';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Crown,
  Gift,
  Layers,
  Loader2,
  Lock,
  ShoppingBag,
  Sparkles,
  Tag,
  XCircle,
  Zap,
} from 'lucide-react';

export const RewardsPage: React.FC = () => {
  const { isAuthenticated, setCurrentView, showGlobalToast } = usePlatform();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'catalog' | 'vouchers'>('catalog');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [redeemingId, setRedeemingId] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const loadStore = useCallback(async () => {
    const token = getAuthToken();
    if (!isAuthenticated || !token) {
      setLoading(false);
      setData(null);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const overview = await apiFetch('/earn-learn/overview');
      setData(overview);
    } catch (err: any) {
      setError(err?.message || 'Unable to load unified Rewards Store.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void loadStore();
  }, [loadStore]);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      showGlobalToast(`Voucher code ${code} copied!`);
      setTimeout(() => setCopiedCode(null), 2000);
    } catch {
      showGlobalToast('Unable to copy voucher code.');
    }
  };

  const handleRedeem = async (reward: any) => {
    setRedeemingId(reward.id);
    try {
      const res = await apiFetch<any>('/earn-learn/redeem', {
        method: 'POST',
        body: JSON.stringify({
          rewardId: reward.id,
          platform: 'course',
        }),
      });
      showGlobalToast(`Redeemed "${reward.title}"! Checkout voucher: ${res.couponCode}`);
      await loadStore();
      setActiveTab('vouchers');
    } catch (err: any) {
      showGlobalToast(err?.message || 'Unable to redeem reward.');
    } finally {
      setRedeemingId(null);
    }
  };

  if (!isAuthenticated || !getAuthToken()) {
    return (
      <div className="min-h-screen bg-[#FDFBF9] py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <button
            onClick={() => setCurrentView('home')}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-[#F95C4B] hover:text-[#F95C4B]"
          >
            <ArrowLeft size={14} /> Back to Home
          </button>
          <div className="rounded-3xl bg-white border border-orange-200 p-8 text-center space-y-4 shadow-sm">
            <div className="size-12 rounded-2xl bg-orange-50 text-[#F95C4B] flex items-center justify-center mx-auto">
              <Gift size={24} />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Skyrovix Unified Rewards Vault</h1>
            <p className="text-sm text-slate-600 max-w-lg mx-auto">
              Sign in with your student account to view your real Earn &amp; Learn points wallet, unlock loyalty discounts up to 50%, and mint unique checkout vouchers usable on both Courses &amp; Internships.
            </p>
            <div className="flex justify-center gap-3 pt-2">
              <button
                onClick={() => setCurrentView('login')}
                className="cursor-pointer px-6 py-2.5 rounded-xl bg-[#F95C4B] hover:bg-[#e54b3a] text-white text-xs font-extrabold"
              >
                Sign In to Access Rewards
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
        <p className="text-xs font-bold text-slate-500">Loading Rewards Store &amp; Vouchers...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen bg-[#FDFBF9] py-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full bg-white rounded-3xl border border-red-200 p-8 text-center space-y-3 shadow-xs">
          <XCircle className="size-10 text-red-500 mx-auto" />
          <h3 className="font-extrabold text-slate-900">Unable to Load Rewards</h3>
          <p className="text-xs text-slate-500">{error || 'Try reloading.'}</p>
          <button
            onClick={() => void loadStore()}
            className="cursor-pointer px-5 py-2.5 rounded-xl bg-[#F95C4B] text-white text-xs font-bold"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const {
    settings,
    summary,
    rewards = [],
    vouchers = [],
    claims = [],
    discountTiers = [],
    highPoint50Code,
  } = data;

  const availablePoints = Number(summary?.availablePoints || 0);
  const minClaimPts = Math.max(1, Number(settings?.min_claim_points || 1000));
  const categories: string[] = ['all', ...Array.from(new Set<string>(rewards.map((r: any) => String(r.category || 'discount')).filter(Boolean)))];
  const filteredRewards = rewards.filter((r: any) =>
    selectedCategory === 'all' || String(r.category || 'discount') === selectedCategory
  );

  return (
    <div className="min-h-screen bg-[#FDFBF9] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Top Breadcrumb */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-orange-100">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentView('home')}
              className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:border-[#F95C4B] hover:text-[#F95C4B] shadow-2xs"
            >
              <ArrowLeft size={14} /> Home
            </button>
            <div className="text-xs font-semibold text-slate-500">
              Earn &amp; Learn / <span className="text-[#F95C4B] font-bold">Rewards &amp; Vouchers</span>
            </div>
          </div>
          <button
            onClick={() => setCurrentView('referral')}
            className="cursor-pointer inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-white border border-slate-200 hover:border-[#F95C4B] text-slate-700"
          >
            <Sparkles size={13} className="text-[#F95C4B]" /> Open Referral Hub
          </button>
        </div>

        {/* Hero & Live Wallet Box */}
        <div className="bg-gradient-to-r from-rose-50 via-orange-50 to-amber-50 rounded-3xl p-6 sm:p-10 border border-orange-200/80 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-orange-200 text-[#F95C4B] text-xs font-extrabold">
              <Gift size={14} /> SERVER-VERIFIED REWARD ENGINE
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Redeem Earn &amp; Learn Points for Checkout Vouchers
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every redemption immediately debits your unified wallet with row-level lock protection and generates a unique single-use <span className="font-mono font-bold text-slate-900">SKXREW</span> voucher valid across Courses &amp; Internships.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-orange-200 p-6 shadow-sm shrink-0 w-full md:w-auto space-y-2.5">
            <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
              Available Points Balance
            </div>
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-2xl bg-amber-500/10 border border-amber-300 flex items-center justify-center text-amber-600">
                <Zap size={24} className="fill-amber-500" />
              </div>
              <div>
                <div className="text-3xl font-black text-slate-900 leading-none">
                  {availablePoints.toLocaleString()} pts
                </div>
                <div className="text-xs font-semibold text-slate-500 mt-1">
                  Pending: {Number(summary?.pendingPoints || 0)} pts · Redeemed: {Number(summary?.redeemedPoints || 0)} pts
                </div>
              </div>
            </div>
            {highPoint50Code?.code && (
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-emerald-700 flex items-center gap-1">
                  <Crown size={13} /> 50% VIP: <span className="font-mono">{highPoint50Code.code}</span>
                </span>
                <button onClick={() => void handleCopy(highPoint50Code.code)} className="cursor-pointer font-extrabold text-[#F95C4B] hover:underline">
                  Copy
                </button>
              </div>
            )}
          </div>
        </div>

        {/* View Switcher & Category Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('catalog')}
              className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-extrabold ${
                activeTab === 'catalog' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              Rewards Catalog ({rewards.length})
            </button>
            <button
              onClick={() => setActiveTab('vouchers')}
              className={`cursor-pointer px-4 py-2 rounded-xl text-xs font-extrabold ${
                activeTab === 'vouchers' ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 border border-slate-200'
              }`}
            >
              My Vouchers &amp; Claims ({vouchers.length})
            </button>
          </div>

          {activeTab === 'catalog' && (
            <div className="flex items-center gap-1.5 overflow-x-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`cursor-pointer px-3 py-1.5 rounded-lg text-xs font-bold capitalize ${
                    selectedCategory === cat ? 'bg-[#F95C4B] text-white' : 'bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  {cat === 'all' ? 'All Rewards' : cat}
                </button>
              ))}
            </div>
          )}
        </div>

        {activeTab === 'catalog' ? (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRewards.map((rw: any) => {
                const cost = Number(rw.points_required || 0);
                const meetsMinClaim = availablePoints >= minClaimPts;
                const canAfford = meetsMinClaim && availablePoints >= cost;
                const stock = Number(rw.stock_count ?? -1);
                const claimed = Number(rw.claimed_count || 0);
                const outOfStock = stock >= 0 && claimed >= stock;
                const discountLabel =
                  rw.discount_type === 'fixed_amount' && Number(rw.discount_amount || 0) > 0
                    ? `₹${Number(rw.discount_amount)} OFF`
                    : `${Number(rw.discount_pct || 0)}% OFF`;

                return (
                  <div key={rw.id} className="bg-white rounded-3xl border border-slate-200 p-6 flex flex-col justify-between shadow-2xs">
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-orange-50 text-[#F95C4B] border border-orange-200 inline-flex items-center gap-1">
                          <Tag size={11} /> {rw.image_badge || rw.category || 'Reward'}
                        </span>
                        <span className="text-xs font-extrabold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                          {discountLabel}
                        </span>
                      </div>
                      <h3 className="font-extrabold text-base text-slate-900 mb-1.5">{rw.title}</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">{rw.description}</p>
                    </div>

                    <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <div className="text-[11px] text-slate-500 font-medium">
                          {stock < 0 ? 'Unlimited Stock' : `${Math.max(0, stock - claimed)} remaining`}
                        </div>
                        <div className="text-lg font-black text-slate-900 flex items-center gap-1">
                          <Zap size={15} className="text-amber-500 fill-amber-500" />
                          {cost} pts
                        </div>
                      </div>

                      <button
                        disabled={!canAfford || outOfStock || redeemingId === rw.id}
                        onClick={() => void handleRedeem(rw)}
                        className={`cursor-pointer inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold transition-all ${
                          canAfford && !outOfStock
                            ? 'bg-[#F95C4B] hover:bg-[#e54b3a] text-white shadow-sm'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {redeemingId === rw.id ? (
                          <Loader2 size={14} className="animate-spin" />
                        ) : (
                          <ShoppingBag size={14} />
                        )}
                        {outOfStock
                          ? 'Out of Stock'
                          : !meetsMinClaim
                          ? `Need ${minClaimPts - availablePoints} pts (Min ${minClaimPts})`
                          : canAfford
                          ? 'Redeem Voucher'
                          : `Need ${cost - availablePoints} pts`}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Loyalty Tiers */}
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-2xs">
              <div>
                <h2 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
                  <Layers size={16} className="text-amber-500" /> Student Loyalty Discount Tiers (5% – 50% OFF)
                </h2>
                <p className="text-xs text-slate-500">Unlocked tiers apply automatically with eligible checkout coupons.</p>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {discountTiers.map((tier: any) => {
                  const unlocked =
                    tier.isUnlocked ??
                    (Number(summary?.totalReferralPoints || 0) >= Number(tier.required_points || 0) &&
                      Number(summary?.successfulReferrals || 0) >= Number(tier.required_referrals || 0));
                  return (
                    <div key={tier.id} className={`rounded-2xl border p-4 space-y-1.5 ${unlocked ? 'border-emerald-300 bg-emerald-50/60' : 'border-slate-200 bg-slate-50/50'}`}>
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold text-sm text-slate-900">{tier.name}</span>
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${unlocked ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-600'}`}>
                          {tier.discount_pct}% OFF
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500">
                        Requires <strong>{tier.required_points} pts</strong> &amp; <strong>{tier.required_referrals} referrals</strong>
                      </p>
                      <p className="text-[11px] font-bold flex items-center gap-1">
                        {unlocked ? (
                          <span className="text-emerald-700 flex items-center gap-1"><CheckCircle2 size={13} /> Unlocked</span>
                        ) : (
                          <span className="text-slate-400 flex items-center gap-1"><Lock size={13} /> Locked</span>
                        )}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {vouchers.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-3">
                <Gift size={40} className="mx-auto text-slate-300" />
                <h3 className="text-base font-bold text-slate-900">No Vouchers Minted Yet</h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Redeem points from the catalog to mint unique single-use <span className="font-mono font-bold">SKXREW</span> checkout vouchers.
                </p>
                <button
                  onClick={() => setActiveTab('catalog')}
                  className="cursor-pointer px-4 py-2 rounded-xl text-xs font-bold bg-[#F95C4B] text-white"
                >
                  Browse Rewards Catalog
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {vouchers.map((vc: any) => {
                  const isActive = vc.status === 'active';
                  const discountLabel =
                    vc.discount_type === 'fixed_amount' && Number(vc.discount_amount || 0) > 0
                      ? `₹${Number(vc.discount_amount)} OFF`
                      : `${Number(vc.discount_percent || 0)}% OFF`;

                  return (
                    <div key={vc.id} className={`bg-white rounded-3xl border p-6 shadow-2xs space-y-4 ${isActive ? 'border-emerald-200' : 'border-slate-200 opacity-85'}`}>
                      <div className="flex items-center justify-between text-xs">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                          vc.status === 'active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : vc.status === 'used'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-red-100 text-red-700'
                        }`}>
                          {vc.status}
                        </span>
                        <span className="text-slate-400 font-mono text-[11px]">
                          Expires {vc.expires_at ? new Date(vc.expires_at).toLocaleDateString() : 'Never'}
                        </span>
                      </div>

                      <div>
                        <h4 className="font-extrabold text-base text-slate-900">{vc.reward_title || 'Reward Voucher'}</h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Value: <strong className="text-emerald-700">{discountLabel}</strong>
                          {vc.used_platform ? ` · Redeemed on ${vc.used_platform}` : ''}
                        </p>
                      </div>

                      <div className="bg-orange-50/70 border border-orange-200 rounded-2xl p-4 flex items-center justify-between">
                        <div>
                          <div className="text-[10px] font-bold text-slate-500 uppercase font-mono">Voucher Code</div>
                          <div className="font-mono text-base font-black text-[#F95C4B] tracking-wider">{vc.voucher_code}</div>
                        </div>
                        <button
                          disabled={!isActive}
                          onClick={() => void handleCopy(vc.voucher_code)}
                          className="cursor-pointer inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-white border border-slate-200 hover:border-[#F95C4B] text-slate-800 disabled:opacity-40"
                        >
                          {copiedCode === vc.voucher_code ? <Check size={14} className="text-emerald-600" /> : <Copy size={14} />}
                          {copiedCode === vc.voucher_code ? 'Copied' : 'Copy'}
                        </button>
                      </div>

                      <div className="flex items-center justify-between text-xs pt-1">
                        <span className="text-slate-500">Valid on both Courses &amp; Internships</span>
                        <button
                          onClick={() => setCurrentView('catalog')}
                          className="cursor-pointer font-bold text-[#F95C4B] hover:underline"
                        >
                          Use in Checkout →
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {claims.length > 0 && (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3 shadow-2xs">
                <h3 className="font-extrabold text-sm text-slate-900">Recent Claim Ledger</h3>
                <div className="space-y-2">
                  {claims.map((cl: any) => (
                    <div key={cl.id} className="rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-slate-800">{cl.reward_title}</span>
                        <span className="text-slate-500 ml-2">({cl.points_spent} pts)</span>
                      </div>
                      <span className="font-mono font-bold text-[#F95C4B]">{cl.generated_coupon_code || cl.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
