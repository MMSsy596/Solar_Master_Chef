import React, { useState, useMemo, useId } from 'react';
import {
  ShieldCheck,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  Download,
  RefreshCw,
  Link2,
  Undo2,
  Send,
  Clock,
  Users,
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { DishIllustration } from '../../data/dishIllustrations';
import { IngredientIcon } from '../common/IngredientIcon';
import {
  attachCandidateSourceApi,
  fetchEditorialOverviewApi,
  fetchPublicationManifestApi,
  publishCandidateRecipeApi,
  revokePublishedRecipeApi,
  type EditorialCandidateItem,
  type EditorialOverviewPayload,
} from '../../services/catalogApiClient';
import type { Source } from '../../domain/types';

export interface EditorialStudioPageProps {
  onCatalogChanged?: () => Promise<void> | void;
}

const ADMIN_TOKEN_SESSION_KEY = 'smc_editorial_admin_token_v1';

export const EditorialStudioPage: React.FC<EditorialStudioPageProps> = ({
  onCatalogChanged,
}) => {
  const tokenInputId = useId();
  const [adminToken, setAdminToken] = useState<string>(() => {
    try {
      return sessionStorage.getItem(ADMIN_TOKEN_SESSION_KEY) ?? '';
    } catch {
      return '';
    }
  });

  const [overview, setOverview] = useState<EditorialOverviewPayload | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [successBanner, setSuccessBanner] = useState<string | null>(null);

  const [filterMode, setFilterMode] = useState<'all' | 'published' | 'ready' | 'needs-source'>('all');
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null);

  // Attach Source form state
  const [sourceIdInput, setSourceIdInput] = useState<string>('');
  const [sourceTitleInput, setSourceTitleInput] = useState<string>('');
  const [sourceUrlInput, setSourceUrlInput] = useState<string>('');
  const [sourceRightsStatus, setSourceRightsStatus] = useState<Source['rightsStatus']>('link-only');
  const [sourceRightsEvidence, setSourceRightsEvidence] = useState<string>('');

  // Publish Approval Gate form state
  const [reviewerName, setReviewerName] = useState<string>('');
  const [qaEvidenceRef, setQaEvidenceRef] = useState<string>('');
  const [tempVerified, setTempVerified] = useState<boolean>(false);
  const [allergenVerified, setAllergenVerified] = useState<boolean>(false);
  const [servingCompliant, setServingCompliant] = useState<boolean>(false);
  const [measurementCompliant, setMeasurementCompliant] = useState<boolean>(false);
  const [rightsApproved, setRightsApproved] = useState<boolean>(false);
  const [licenseText, setLicenseText] = useState<string>('Biên soạn độc lập có đối chiếu nguồn tham khảo (link-only)');
  const [rightsEvidenceRef, setRightsEvidenceRef] = useState<string>('');
  const [ownerName, setOwnerName] = useState<string>('');
  const [ownerEvidenceRef, setOwnerEvidenceRef] = useState<string>('');

  // Revoke form state
  const [revokeActor, setRevokeActor] = useState<string>('');
  const [revokeReason, setRevokeReason] = useState<string>('');

  const loadOverview = async (tokenOverride?: string) => {
    const token = (tokenOverride ?? adminToken).trim();
    if (!token) {
      setErrorBanner('Vui lòng nhập khóa quản trị SMC_ADMIN_TOKEN để kết nối cổng biên tập.');
      return;
    }

    setIsLoading(true);
    setErrorBanner(null);
    setSuccessBanner(null);

    const res = await fetchEditorialOverviewApi(token);
    setIsLoading(false);

    if (!res.ok) {
      setErrorBanner(
        res.details?.length
          ? `${res.message} (${res.details.join('; ')})`
          : `${res.message} (${res.code})`,
      );
      return;
    }

    try {
      sessionStorage.setItem(ADMIN_TOKEN_SESSION_KEY, token);
    } catch {
      // Ignore private-mode sessionStorage failure
    }

    setOverview(res.data);
    if (!selectedRecipeId && res.data.candidates.length > 0) {
      setSelectedRecipeId(res.data.candidates[0]!.recipe.id);
    }
  };

  const ingredientMap = useMemo(
    () => new Map((overview?.ingredients ?? []).map((i) => [i.id, i])),
    [overview?.ingredients],
  );
  const sourceMap = useMemo(
    () => new Map((overview?.sources ?? []).map((s) => [s.id, s])),
    [overview?.sources],
  );

  const filteredCandidates = useMemo(() => {
    const list = overview?.candidates ?? [];
    return list.filter((item) => {
      if (filterMode === 'published') return item.recipe.status === 'published';
      if (filterMode === 'ready') return item.recipe.status !== 'published' && item.readyForReview;
      if (filterMode === 'needs-source') return !item.hasValidSources;
      return true;
    });
  }, [overview?.candidates, filterMode]);

  const activeCandidate: EditorialCandidateItem | null = useMemo(() => {
    if (!overview || !selectedRecipeId) return null;
    return overview.candidates.find((c) => c.recipe.id === selectedRecipeId) ?? null;
  }, [overview, selectedRecipeId]);

  const allPublishGatesChecked =
    Boolean(activeCandidate?.readyForReview) &&
    reviewerName.trim().length > 0 &&
    qaEvidenceRef.trim().length > 0 &&
    tempVerified &&
    allergenVerified &&
    servingCompliant &&
    measurementCompliant &&
    rightsApproved &&
    licenseText.trim().length > 0 &&
    rightsEvidenceRef.trim().length > 0 &&
    ownerName.trim().length > 0 &&
    ownerEvidenceRef.trim().length > 0;

  const handleAttachSource = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCandidate || isSubmitting) return;

    setIsSubmitting(true);
    setErrorBanner(null);
    setSuccessBanner(null);

    const res = await attachCandidateSourceApi(adminToken, activeCandidate.recipe.id, {
      id: sourceIdInput.trim(),
      title: sourceTitleInput.trim(),
      url: sourceUrlInput.trim(),
      rightsStatus: sourceRightsStatus,
      rightsEvidence: sourceRightsEvidence.trim() || null,
    });

    setIsSubmitting(false);

    if (!res.ok) {
      setErrorBanner(
        res.details?.length
          ? `${res.message}: ${res.details.join('; ')}`
          : `${res.message} (${res.code})`,
      );
      return;
    }

    setSourceIdInput('');
    setSourceTitleInput('');
    setSourceUrlInput('');
    setSourceRightsEvidence('');
    await loadOverview();
    setSuccessBanner(`Đã gắn nguồn '${res.data.source.id}' cho món '${res.data.recipe.titleVi}'.`);
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCandidate || !allPublishGatesChecked || isSubmitting) return;

    setIsSubmitting(true);
    setErrorBanner(null);
    setSuccessBanner(null);

    const res = await publishCandidateRecipeApi(adminToken, {
      recipeId: activeCandidate.recipe.id,
      reviewer: reviewerName.trim(),
      qaEvidenceRefs: [qaEvidenceRef.trim()],
      safetyCheck: {
        temperatureVerified: tempVerified,
        allergenClearanceVerified: allergenVerified,
        servingProtocolCompliant: servingCompliant,
        measurementPolicyCompliant: measurementCompliant,
      },
      rights: {
        recipeText: 'approved',
        images: 'none',
        license: licenseText.trim(),
        evidenceRefs: [rightsEvidenceRef.trim()],
      },
      ownerApproval: {
        approvedBy: ownerName.trim(),
        evidenceRef: ownerEvidenceRef.trim(),
      },
    });

    setIsSubmitting(false);

    if (!res.ok) {
      setErrorBanner(
        res.details?.length
          ? `${res.message}: ${res.details.join('; ')}`
          : `${res.message} (${res.code})`,
      );
      return;
    }

    await loadOverview();
    await onCatalogChanged?.();
    setSuccessBanner(
      `Đã duyệt xuất bản thành công món '${res.data.recipe.titleVi}' lên hệ thống Public (${res.data.catalogRevision}).`,
    );
  };

  const handleRevoke = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCandidate || isSubmitting) return;

    setIsSubmitting(true);
    setErrorBanner(null);
    setSuccessBanner(null);

    const res = await revokePublishedRecipeApi(adminToken, {
      recipeId: activeCandidate.recipe.id,
      actor: revokeActor.trim(),
      reason: revokeReason.trim(),
    });

    setIsSubmitting(false);

    if (!res.ok) {
      setErrorBanner(
        res.details?.length
          ? `${res.message}: ${res.details.join('; ')}`
          : `${res.message} (${res.code})`,
      );
      return;
    }

    setRevokeReason('');
    await loadOverview();
    await onCatalogChanged?.();
    setSuccessBanner(
      `Đã thu hồi món '${res.data.recipe.titleVi}' khỏi danh mục Public (${res.data.catalogRevision}).`,
    );
  };

  const handleDownloadManifest = async () => {
    setErrorBanner(null);
    const res = await fetchPublicationManifestApi(adminToken);
    if (!res.ok) {
      setErrorBanner(`${res.message} (${res.code})`);
      return;
    }

    const blob = new Blob([`${JSON.stringify(res.data, null, 2)}\n`], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'publication-manifest.json';
    anchor.click();
    URL.revokeObjectURL(url);
    setSuccessBanner('Đã xuất tệp publication-manifest.json hợp lệ.');
  };

  const publishedCount = overview?.manifest.approvedCount ?? 0;
  const readyDraftCount =
    overview?.candidates.filter((c) => c.recipe.status !== 'published' && c.readyForReview)
      .length ?? 0;

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-6">
      <header className="bg-card border border-border rounded-2xl p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-primary/15 text-primary shrink-0">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1 className="text-xl md:text-2xl font-bold font-serif text-foreground">
              Quản trị Xuất bản & Kiểm duyệt Công thức
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground mt-1">
              Kiểm soát cổng an toàn thực phẩm, đối chiếu nguồn gốc và phê duyệt xuất bản món ăn lên danh mục Public.
            </p>
          </div>
        </div>

        {overview && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void loadOverview()}
              disabled={isLoading}
              className="btn btn-outline text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              <RefreshCw size={14} className={cn(isLoading && 'animate-spin')} /> Làm mới
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadManifest()}
              className="btn btn-outline text-xs py-1.5 px-3 flex items-center gap-1.5"
            >
              <Download size={14} /> Xuất publication-manifest.json
            </button>
          </div>
        )}
      </header>

      {/* Admin Token Gate */}
      <section className="bg-card border border-border rounded-2xl p-4 shadow-sm">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void loadOverview();
          }}
          className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
        >
          <div className="flex-1">
            <label
              htmlFor={tokenInputId}
              className="text-xs font-bold text-foreground flex items-center gap-1.5 mb-1.5"
            >
              <KeyRound size={14} className="text-primary" /> Khóa quản trị máy chủ (SMC_ADMIN_TOKEN)
            </label>
            <input
              id={tokenInputId}
              type="password"
              autoComplete="off"
              placeholder="Nhập SMC_ADMIN_TOKEN để mở bảng kiểm duyệt..."
              value={adminToken}
              onChange={(e) => setAdminToken(e.target.value)}
              className="form-control w-full text-sm py-2"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading || !adminToken.trim()}
            className="btn btn-primary text-sm py-2 px-5 shrink-0"
          >
            {isLoading ? 'Đang kết nối...' : 'Kết nối cổng quản trị'}
          </button>
        </form>
      </section>

      {errorBanner && (
        <div
          role="alert"
          className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm flex items-start gap-2"
        >
          <AlertTriangle size={18} className="shrink-0 mt-0.5" />
          <span>{errorBanner}</span>
        </div>
      )}

      {successBanner && (
        <div
          role="status"
          className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-start gap-2"
        >
          <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
          <span>{successBanner}</span>
        </div>
      )}

      {overview && (
        <>
          {/* Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
              <p className="text-xs text-muted-foreground font-semibold">Tổng hồ sơ món ứng viên</p>
              <p className="text-2xl font-extrabold text-foreground mt-1">
                {overview.candidates.length}
              </p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
              <p className="text-xs text-muted-foreground font-semibold">Đang xuất bản Public</p>
              <p
                data-testid="editorial-published-count"
                className="text-2xl font-extrabold text-emerald-700 mt-1"
              >
                {publishedCount}
              </p>
            </div>
            <div className="bg-card border border-border rounded-2xl p-4 shadow-sm">
              <p className="text-xs text-muted-foreground font-semibold">
                Ứng viên đủ nguồn sẵn sàng duyệt
              </p>
              <p className="text-2xl font-extrabold text-amber-700 mt-1">{readyDraftCount}</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Candidate List */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex flex-wrap gap-1.5 bg-muted p-1 rounded-xl border border-border">
                {(
                  [
                    { id: 'all', label: `Tất cả (${overview.candidates.length})` },
                    { id: 'published', label: `Public (${publishedCount})` },
                    { id: 'ready', label: `Sẵn sàng (${readyDraftCount})` },
                    { id: 'needs-source', label: 'Thiếu nguồn' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFilterMode(tab.id)}
                    className={cn(
                      'px-2.5 py-1.5 rounded-lg text-xs font-bold transition-colors',
                      filterMode === tab.id
                        ? 'bg-card text-foreground shadow-sm'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2 max-h-[68vh] overflow-y-auto pr-1">
                {filteredCandidates.map((item) => {
                  const isSelected = item.recipe.id === activeCandidate?.recipe.id;
                  const isPub = item.recipe.status === 'published';
                  return (
                    <button
                      key={item.recipe.id}
                      type="button"
                      data-testid={`candidate-row-${item.recipe.id}`}
                      onClick={() => setSelectedRecipeId(item.recipe.id)}
                      className={cn(
                        'w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3',
                        isSelected
                          ? 'bg-primary/5 border-primary shadow-sm ring-1 ring-primary/20'
                          : 'bg-card border-border hover:border-primary/40',
                      )}
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-sm text-foreground truncate">
                          {item.recipe.titleVi}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-0.5">
                          {item.recipe.id} · {item.recipe.baseServings} suất ·{' '}
                          {item.recipe.sourceIds.length} nguồn
                        </p>
                      </div>
                      <span
                        className={cn(
                          'text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0',
                          isPub
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.readyForReview
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-muted text-muted-foreground',
                        )}
                      >
                        {isPub ? 'Published' : item.readyForReview ? 'Đủ nguồn' : 'Cần nguồn'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Review & Action Panel */}
            <div className="lg:col-span-7">
              {activeCandidate ? (
                <div className="bg-card border border-border rounded-2xl p-5 shadow-sm space-y-5">
                  <div className="flex flex-col sm:flex-row gap-4 items-start">
                    <div className="w-32 h-24 rounded-xl bg-muted/40 border border-border p-1.5 shrink-0 flex items-center justify-center">
                      <DishIllustration
                        recipeId={activeCandidate.recipe.id}
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-primary">
                        Trạng thái: {activeCandidate.recipe.status}
                      </span>
                      <h2 className="text-xl font-bold text-foreground mt-0.5">
                        {activeCandidate.recipe.titleVi}
                      </h2>
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground mt-1.5">
                        <span className="inline-flex items-center gap-1">
                          <Users size={13} /> {activeCandidate.recipe.baseServings} suất (
                          {activeCandidate.recipe.minServings}–{activeCandidate.recipe.maxServings})
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={13} /> Sơ chế {activeCandidate.recipe.prepMinutes}p · Nấu{' '}
                          {activeCandidate.recipe.cookMinutes}p
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Ingredient & Source inspection */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="bg-muted/30 rounded-xl p-3 border border-border/60">
                      <h3 className="font-bold text-foreground mb-2">
                        Nguyên liệu ({activeCandidate.recipe.ingredients.length})
                      </h3>
                      <ul className="space-y-1.5">
                        {activeCandidate.recipe.ingredients.map((line) => {
                          const ing = ingredientMap.get(line.ingredientId);
                          return (
                            <li
                              key={line.ingredientId}
                              className="flex items-center justify-between gap-2"
                            >
                              <span className="inline-flex items-center gap-1.5 truncate">
                                <IngredientIcon
                                  ingredientId={line.ingredientId}
                                  category={ing?.category}
                                  size="micro"
                                />
                                <span>{ing?.nameVi ?? line.ingredientId}</span>
                              </span>
                              <span className="font-semibold text-muted-foreground shrink-0">
                                {line.quantity.value} {line.quantity.unit} ({line.scaling})
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </div>

                    <div className="bg-muted/30 rounded-xl p-3 border border-border/60">
                      <h3 className="font-bold text-foreground mb-2">
                        Nguồn tham chiếu ({activeCandidate.recipe.sourceIds.length})
                      </h3>
                      {activeCandidate.recipe.sourceIds.length === 0 ? (
                        <p className="text-amber-700 font-medium">
                          Chưa có nguồn tham chiếu. Hãy gắn nguồn ở biểu mẫu bên dưới trước khi duyệt.
                        </p>
                      ) : (
                        <ul className="space-y-1.5">
                          {activeCandidate.recipe.sourceIds.map((sid) => {
                            const src = sourceMap.get(sid);
                            return (
                              <li key={sid} className="break-words">
                                <span className="font-semibold text-foreground">
                                  {src?.title ?? sid}
                                </span>
                                {src?.url && (
                                  <a
                                    href={src.url}
                                    target="_blank"
                                    rel="noreferrer noopener"
                                    className="block underline text-primary truncate"
                                  >
                                    {src.url}
                                  </a>
                                )}
                              </li>
                            );
                          })}
                        </ul>
                      )}
                    </div>
                  </div>

                  {/* Attach Source Form (when not currently published) */}
                  {activeCandidate.recipe.status !== 'published' && (
                    <form
                      onSubmit={(e) => void handleAttachSource(e)}
                      className="bg-muted/25 border border-border rounded-xl p-4 space-y-3"
                    >
                      <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                        <Link2 size={15} className="text-primary" /> Bổ sung nguồn tham chiếu cho công thức
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Mã nguồn (vd: src-bo-xao-01)"
                          value={sourceIdInput}
                          onChange={(e) => setSourceIdInput(e.target.value)}
                          className="form-control text-xs py-1.5"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Tiêu đề nguồn tham khảo"
                          value={sourceTitleInput}
                          onChange={(e) => setSourceTitleInput(e.target.value)}
                          className="form-control text-xs py-1.5"
                          required
                        />
                        <input
                          type="url"
                          placeholder="https://..."
                          value={sourceUrlInput}
                          onChange={(e) => setSourceUrlInput(e.target.value)}
                          className="form-control text-xs py-1.5 sm:col-span-2"
                          required
                        />
                        <select
                          value={sourceRightsStatus}
                          onChange={(e) =>
                            setSourceRightsStatus(e.target.value as Source['rightsStatus'])
                          }
                          className="form-control text-xs py-1.5"
                        >
                          <option value="link-only">link-only (chỉ dẫn link tham khảo)</option>
                          <option value="permission-granted">permission-granted</option>
                          <option value="open-license">open-license</option>
                          <option value="public-domain">public-domain</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Ghi chú bằng chứng bản quyền (tùy chọn)"
                          value={sourceRightsEvidence}
                          onChange={(e) => setSourceRightsEvidence(e.target.value)}
                          className="form-control text-xs py-1.5"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="btn btn-outline text-xs py-1.5 px-3"
                      >
                        Gắn nguồn đối chiếu
                      </button>
                    </form>
                  )}

                  {/* Publish Gate OR Revoke Panel */}
                  {activeCandidate.recipe.status !== 'published' ? (
                    <form
                      onSubmit={(e) => void handlePublish(e)}
                      className="border border-primary/25 bg-primary/5 rounded-xl p-4 space-y-3"
                    >
                      <h3 className="text-sm font-bold text-foreground">
                        Cổng Phê duyệt & Xuất bản lên Public
                      </h3>

                      {activeCandidate.blockers.length > 0 && (
                        <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                          Chưa thể duyệt: {activeCandidate.blockers.join(' ')}
                        </div>
                      )}

                      <div className="space-y-2 text-xs">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={tempVerified}
                            onChange={(e) => setTempVerified(e.target.checked)}
                          />
                          <span>Đã kiểm tra thời gian & hướng dẫn nấu chín an toàn thực phẩm</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={allergenVerified}
                            onChange={(e) => setAllergenVerified(e.target.checked)}
                          />
                          <span>Đã đối soát thông tin dị ứng của toàn bộ nguyên liệu</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={servingCompliant}
                            onChange={(e) => setServingCompliant(e.target.checked)}
                          />
                          <span>Tuân thủ quy chuẩn khẩu phần ADR-010</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={measurementCompliant}
                            onChange={(e) => setMeasurementCompliant(e.target.checked)}
                          />
                          <span>Tuân thủ chính sách định lượng & gia vị review ADR-009</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={rightsApproved}
                            onChange={(e) => setRightsApproved(e.target.checked)}
                          />
                          <span>Xác nhận văn bản công thức biên soạn độc lập, hợp lệ bản quyền</span>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        <input
                          type="text"
                          placeholder="Người kiểm duyệt QA (reviewer)"
                          value={reviewerName}
                          onChange={(e) => setReviewerName(e.target.value)}
                          className="form-control text-xs py-1.5"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Mã biên bản QA (vd: github:issue-comment:MMSsy596/Solar_Master_Chef#72:1)"
                          value={qaEvidenceRef}
                          onChange={(e) => setQaEvidenceRef(e.target.value)}
                          className="form-control text-xs py-1.5"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Giấy phép / Quyền sử dụng"
                          value={licenseText}
                          onChange={(e) => setLicenseText(e.target.value)}
                          className="form-control text-xs py-1.5"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Mã bằng chứng bản quyền (vd: github:issue-comment:MMSsy596/Solar_Master_Chef#62:1)"
                          value={rightsEvidenceRef}
                          onChange={(e) => setRightsEvidenceRef(e.target.value)}
                          className="form-control text-xs py-1.5"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Chủ dự án phê duyệt (approvedBy)"
                          value={ownerName}
                          onChange={(e) => setOwnerName(e.target.value)}
                          className="form-control text-xs py-1.5"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Mã phê duyệt Chủ dự án (vd: github:issue-comment:MMSsy596/Solar_Master_Chef#80:1)"
                          value={ownerEvidenceRef}
                          onChange={(e) => setOwnerEvidenceRef(e.target.value)}
                          className="form-control text-xs py-1.5"
                          required
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={!allPublishGatesChecked || isSubmitting}
                        className="btn btn-primary text-sm py-2 px-4 flex items-center gap-2"
                      >
                        <Send size={15} />{' '}
                        {isSubmitting ? 'Đang xuất bản...' : 'Phê duyệt & Xuất bản lên Public'}
                      </button>
                    </form>
                  ) : (
                    <form
                      onSubmit={(e) => void handleRevoke(e)}
                      className="border border-red-200 bg-red-50/50 rounded-xl p-4 space-y-3"
                    >
                      <h3 className="text-sm font-bold text-red-900 flex items-center gap-1.5">
                        <Undo2 size={15} /> Thu hồi công thức khỏi danh mục Public
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          placeholder="Người thực hiện thu hồi"
                          value={revokeActor}
                          onChange={(e) => setRevokeActor(e.target.value)}
                          className="form-control text-xs py-1.5"
                          required
                        />
                        <input
                          type="text"
                          placeholder="Lý do thu hồi (vd: cần rà soát lại định lượng)"
                          value={revokeReason}
                          onChange={(e) => setRevokeReason(e.target.value)}
                          className="form-control text-xs py-1.5"
                          required
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={isSubmitting || !revokeActor.trim() || !revokeReason.trim()}
                        className="btn btn-outline text-red-700 border-red-300 text-xs py-1.5 px-3"
                      >
                        Xác nhận thu hồi xuất bản
                      </button>
                    </form>
                  )}
                </div>
              ) : (
                <div className="bg-card border border-border rounded-2xl p-8 text-center text-sm text-muted-foreground">
                  Chọn một món ăn ở danh sách bên trái để kiểm tra và phê duyệt.
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
};
