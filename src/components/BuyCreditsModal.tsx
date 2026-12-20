import React, { useState } from 'react';
import { Gamepad2, Sparkles, CheckCircle2, X, Key, Gift, ShieldCheck, Check, AlertCircle } from 'lucide-react';
import { sound } from '../utils/sound';
import { localGuestFallbackEnabled } from '../lib/localTesting';

export const trialEnabled = localGuestFallbackEnabled || location.hostname === 'diwaniya-game-preview.vercel.app';

export const TEN_GAME_CODES = [
  { code: 'DIWAN-10-Q801', label: 'كود ديوانية 1', games: 10 },
  { code: 'MAJLES-10-KW02', label: 'كود مجلس 2', games: 10 },
  { code: 'CHALLENGE-10-PR03', label: 'كود التحدي 3', games: 10 },
  { code: 'THAKAFY-10-GL04', label: 'كود الثقافة 4', games: 10 },
  { code: 'HEROES-10-ST05', label: 'كود الأبطال 5', games: 10 },
  { code: 'Q8GAME-10-VIP06', label: 'كود كويت جيمز 6', games: 10 },
  { code: 'WINNER-10-PS07', label: 'كود الفائزين 7', games: 10 },
  { code: 'SUPER-10-PL08', label: 'كود سوبر جيم 8', games: 10 },
  { code: 'ROYAL-10-GM09', label: 'كود رويال 9', games: 10 },
  { code: 'MASTER-10-TN10', label: 'كود ماستر 10', games: 10 },
];

export const normalizeCode=(code:string)=>code.trim().toUpperCase().replace(/[- ]/g,'');
export const findCode=(value:string)=>TEN_GAME_CODES.find(item=>normalizeCode(item.code)===normalizeCode(value));

interface BuyCreditsModalProps {
  usedCodes: string[];
  currentCredits: number;
  userName?: string;
  onClose: () => void;
  onPurchaseSuccess: (addedGamesCount: number, code?: string) => Promise<void> | void;
}

export const BuyCreditsModal: React.FC<BuyCreditsModalProps> = ({
  usedCodes,
  currentCredits,
  userName,
  onClose,
  onPurchaseSuccess,
}) => {
  const [inputCode, setInputCode] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const handleRedeemCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if(isSubmitting)return;
    setError(null);
    const item=findCode(inputCode);
    if(!trialEnabled)return setError('تفعيل الرموز متاح في نسخة التجربة فقط.');
    if(!item)return setError('تأكد من الرمز أو اختار واحد من القائمة.');
    if(usedCodes.includes(item.code))return setError('استخدمت هالرمز من قبل.');
    const formatted=item.code;
    setIsSubmitting(true);
    try {
      await onPurchaseSuccess(item.games,formatted);
      sound.playFanfare();
      setIsSubmitting(false);
      setSuccessMessage(`تم تفعيل الكود (${formatted}) بنجاح! تم إضافة 10 ألعاب جديدة لرصيدك 🎉`);
      setInputCode('');

      // Auto-close modal after 2 seconds or let user click button
      setTimeout(() => {
        onClose();
      }, 2200);
    } catch (err) {
      console.error('Error redeeming code:', err);
      setIsSubmitting(false);
      setError('حدث خطأ أثناء تفعيل الكود، يرجى المحاولة مرة أخرى.');
      sound.playWrong();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/90 backdrop-blur-md overflow-y-auto font-['Cairo',sans-serif] text-white animate-fadeIn">
      <div className="bg-slate-900 border-2 border-amber-500/50 rounded-3xl p-5 sm:p-7 max-w-xl w-full shadow-2xl relative my-auto space-y-6">
        
        {/* Close Button */}
        <button
          onClick={() => {
            sound.playClick();
            onClose();
          }}
          className="absolute top-4 left-4 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center space-y-2 pt-2">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-yellow-600 text-slate-950 shadow-lg shadow-amber-500/20">
            <Key className="w-8 h-8 stroke-[2.5]" />
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white">
            تفعيل كود الألعاب 🔑
          </h2>

          <p className="text-slate-300 text-xs sm:text-sm max-w-md mx-auto">
            {userName ? `أهلا بك يا ${userName}، ` : ''}اختار رمز عشان تضيف ١٠ ألعاب تجريبية. الرصيد محفوظ على هالمتصفح بس.
          </p>

          {/* Current Credits Display Pill */}
          <div className="inline-flex items-center gap-2 bg-slate-950 px-4 py-1.5 rounded-full border border-amber-500/40 text-xs font-black text-amber-300 shadow-inner">
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>رصيدك الحالي:</span>
            <span className="text-sm font-mono text-amber-200">🎮 {currentCredits} ألعاب</span>
          </div>
        </div>

        {/* Success Alert Banner */}
        {successMessage ? (
          <div className="p-6 rounded-2xl bg-emerald-950/90 border-2 border-emerald-500 text-center space-y-4 animate-scaleUp">
            <div className="w-12 h-12 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/40">
              <CheckCircle2 className="w-7 h-7 stroke-[3]" />
            </div>
            <div>
              <h3 className="text-xl font-black text-emerald-200">{successMessage}</h3>
              <p className="text-xs text-emerald-300 mt-1">يمكنك الآن الانطلاق مباشرة في اللعبة والاستمتاع بتحدي الأسئلة!</p>
            </div>

            <button
              onClick={() => {
                sound.playClick();
                onClose();
              }}
              className="px-6 py-3 rounded-xl bg-emerald-500 text-slate-950 font-black text-sm hover:bg-emerald-400 transition cursor-pointer shadow-lg"
            >
              الانطلاق للعب الآن 🔥
            </button>
          </div>
        ) : (
          <form onSubmit={handleRedeemCode} className="space-y-5">
            {/* Activation Code Input */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold text-amber-300 flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-amber-400" />
                <span>أدخل كود التفعيل (يعطي 10 ألعاب):</span>
              </label>

              <div className="relative">
                <input
                  type="text"
                  value={inputCode || ''}
                  onChange={(e) => {
                    setInputCode(e.target.value);
                    if (error) setError(null);
                  }}
                  placeholder="مثال: DIWANIYA10"
                  className="w-full bg-slate-950 border-2 border-amber-500/40 rounded-2xl px-4 py-3.5 text-center text-lg font-mono font-black text-amber-200 placeholder-slate-600 focus:outline-none focus:border-amber-400 tracking-wider dir-ltr"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-950/90 border border-rose-500/60 text-rose-300 text-xs font-bold text-center flex items-center justify-center gap-2 animate-shake">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{error}</span>
                </div>
              )}
            </div>

            {/* Quick Promo Code Suggestion Pills & 10 Game Codes Grid */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1">
                  <Gift className="w-4 h-4 text-amber-400" />
                  متبقي {TEN_GAME_CODES.length-usedCodes.length} من 10 رموز
                </span>
                <span className="text-[10px] text-slate-400">انقر للتعبئة التلقائية</span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-1.5 max-h-36 overflow-y-auto p-1 bg-slate-950/70 rounded-xl border border-slate-800">
                {TEN_GAME_CODES.map((item, idx) => (
                  <button
                    key={item.code}
                    disabled={usedCodes.includes(item.code)}
                    title={item.code}
                    type="button"
                    onClick={() => {
                      sound.playClick();
                      setInputCode(item.code);
                      setError(null);
                    }}
                    className={`disabled:opacity-50 disabled:cursor-not-allowed p-1.5 rounded-lg border text-center transition cursor-pointer text-xs font-mono font-bold ${
                      inputCode === item.code
                        ? 'bg-amber-500 text-slate-950 border-amber-300 font-black shadow-md'
                        : 'bg-slate-900 border-amber-500/30 text-amber-300 hover:bg-slate-800 hover:border-amber-400'
                    }`}
                  >
                    <div className="text-[10px] text-slate-400 font-sans">{usedCodes.includes(item.code)?'تم التفعيل ✓':'رمز '+(idx+1)}</div>
                    <div className="truncate">{item.code}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Redeem Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-500 hover:from-amber-300 hover:to-yellow-400 text-slate-950 font-black text-base shadow-xl shadow-amber-500/25 flex items-center justify-center gap-2 transition transform hover:scale-[1.01] active:scale-95 cursor-pointer disabled:opacity-50"
            >
              {isSubmitting ? (
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>جاري التحقق وتفعيل الكود...</span>
                </div>
              ) : (
                <>
                  <Key className="w-5 h-5 text-slate-950 fill-slate-950" />
                  <span>تفعيل الكود 🎮</span>
                </>
              )}
            </button>

            {/* Security note removed */}
          </form>
        )}

      </div>
    </div>
  );
};

