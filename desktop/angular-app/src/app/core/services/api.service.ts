import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import {
  AppSettings,
  AspectPreset,
  AudioMixSettings,
  AudioStudioState,
  AudioTrack,
  Clip,
  ClipConfiguration,
  ClipConfigurationOut,
  ClipWaveforms,
  DashboardStats,
  ExportProfile,
  GenerationConfiguration,
  GenerationConfigurationOut,
  GenerationProfile,
  SourceQualityAssessment,
  Highlight,
  ProcessingJob,
  Project,
  SourceVideo,
  Speaker,
  SubtitlePreset,
  Transcription,
  VideoImportResponse,
  VideoMetadata,
} from '../models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  readonly baseUrl = 'http://127.0.0.1:8000/api';

  getHealth(): Observable<{ status: string; version: string; hardware: Record<string, unknown> }> {
    return this.http.get<{ status: string; version: string; hardware: Record<string, unknown> }>(
      `${this.baseUrl}/health`
    );
  }

  getDashboard(): Observable<DashboardStats> {
    return this.http.get<DashboardStats>(`${this.baseUrl}/dashboard`);
  }

  listProjects(): Observable<Project[]> {
    return this.http.get<Project[]>(`${this.baseUrl}/projects`);
  }

  createProject(name: string, description?: string): Observable<Project> {
    return this.http.post<Project>(`${this.baseUrl}/projects`, { name, description });
  }

  getProject(id: string): Observable<Project> {
    return this.http.get<Project>(`${this.baseUrl}/projects/${id}`);
  }

  deleteProject(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/projects/${id}`);
  }

  createFullVideoClip(
    videoId: string,
    subtitlePreset = 'hormozi',
    audioMode: 'preserve' | 'replace' = 'preserve'
  ): Observable<{
    clip: Clip;
    project_id: string;
    video_id: string;
    audio_mode?: string;
    message: string;
  }> {
    const params = new URLSearchParams({
      subtitle_preset: subtitlePreset,
      audio_mode: audioMode,
    });
    return this.http.post<{
      clip: Clip;
      project_id: string;
      video_id: string;
      audio_mode?: string;
      message: string;
    }>(`${this.baseUrl}/videos/${videoId}/full-clip?${params.toString()}`, {});
  }

  listVideos(projectId?: string): Observable<SourceVideo[]> {
    const query = projectId ? `?project_id=${encodeURIComponent(projectId)}` : '';
    return this.http.get<SourceVideo[]>(`${this.baseUrl}/videos${query}`);
  }

  importVideo(file: File, projectId?: string, projectName?: string): Observable<VideoImportResponse> {
    const form = new FormData();
    form.append('file', file);
    if (projectId) {
      form.append('project_id', projectId);
    }
    if (projectName) {
      form.append('project_name', projectName);
    }
    return this.http.post<VideoImportResponse>(`${this.baseUrl}/videos/import`, form);
  }

  getVideoMetadata(videoId: string): Observable<VideoMetadata> {
    return this.http.get<VideoMetadata>(`${this.baseUrl}/videos/${videoId}/metadata`);
  }

  analyzeVideo(videoId: string, body: Record<string, unknown> = {}): Observable<ProcessingJob> {
    return this.http.post<ProcessingJob>(`${this.baseUrl}/videos/${videoId}/analyze`, body);
  }

  getGenerationConfiguration(videoId: string): Observable<GenerationConfigurationOut> {
    return this.http.get<GenerationConfigurationOut>(
      `${this.baseUrl}/videos/${videoId}/generation-configuration`
    );
  }

  saveGenerationConfiguration(
    videoId: string,
    body: {
      configuration: GenerationConfiguration;
      apply_profile?: boolean;
      profile_id?: string | null;
      confirm_overwrite?: boolean;
    }
  ): Observable<GenerationConfigurationOut> {
    return this.http.put<GenerationConfigurationOut>(
      `${this.baseUrl}/videos/${videoId}/generation-configuration`,
      body
    );
  }

  validateGenerationConfiguration(
    videoId: string,
    configuration: GenerationConfiguration
  ): Observable<{ validation: GenerationConfigurationOut['validation']; summary: string[] }> {
    return this.http.post<{ validation: GenerationConfigurationOut['validation']; summary: string[] }>(
      `${this.baseUrl}/videos/${videoId}/generation-configuration/validate`,
      configuration
    );
  }

  videoThumbnailUrl(videoId: string): string {
    return `${this.baseUrl}/videos/${videoId}/thumbnail`;
  }

  videoMediaUrl(videoId: string): string {
    return `${this.baseUrl}/videos/${videoId}/media`;
  }

  clipMediaUrl(clipId: string, kind: 'auto' | 'preview' | 'output' = 'auto'): string {
    return `${this.baseUrl}/clips/${clipId}/media?kind=${kind}`;
  }

  audioTrackMediaUrl(trackId: string): string {
    return `${this.baseUrl}/audio-tracks/${trackId}/media`;
  }

  listGenerationProfiles(): Observable<GenerationProfile[]> {
    return this.http.get<GenerationProfile[]>(`${this.baseUrl}/generation-profiles`);
  }

  createGenerationProfile(body: {
    name: string;
    slug?: string;
    description?: string;
    config_json: GenerationConfiguration;
  }): Observable<GenerationProfile> {
    return this.http.post<GenerationProfile>(`${this.baseUrl}/generation-profiles`, body);
  }

  updateGenerationProfile(
    id: string,
    body: { name?: string; description?: string; config_json?: GenerationConfiguration }
  ): Observable<GenerationProfile> {
    return this.http.patch<GenerationProfile>(`${this.baseUrl}/generation-profiles/${id}`, body);
  }

  duplicateGenerationProfile(id: string, name?: string): Observable<GenerationProfile> {
    return this.http.post<GenerationProfile>(`${this.baseUrl}/generation-profiles/${id}/duplicate`, {
      name: name || null,
    });
  }

  deleteGenerationProfile(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/generation-profiles/${id}`);
  }

  getSourceQuality(
    videoId: string,
    opts: {
      aspect_ratio?: string;
      allow_upscale?: boolean;
      content_hint?: string | null;
      requested_width?: number;
      requested_height?: number;
    } = {}
  ): Observable<SourceQualityAssessment> {
    const params = new URLSearchParams();
    if (opts.aspect_ratio) params.set('aspect_ratio', opts.aspect_ratio);
    if (opts.allow_upscale != null) params.set('allow_upscale', String(opts.allow_upscale));
    if (opts.content_hint) params.set('content_hint', opts.content_hint);
    if (opts.requested_width != null) params.set('requested_width', String(opts.requested_width));
    if (opts.requested_height != null) params.set('requested_height', String(opts.requested_height));
    const query = params.toString();
    return this.http.get<SourceQualityAssessment>(
      `${this.baseUrl}/videos/${videoId}/source-quality${query ? `?${query}` : ''}`
    );
  }

  applyAdaptiveGenerationConfiguration(videoId: string): Observable<GenerationConfigurationOut> {
    return this.http.post<GenerationConfigurationOut>(
      `${this.baseUrl}/videos/${videoId}/generation-configuration/apply-adaptive`,
      {}
    );
  }

  transcribeVideo(
    videoId: string,
    body: { language?: string | null; whisper_model?: string | null; force?: boolean } = {}
  ): Observable<ProcessingJob> {
    return this.http.post<ProcessingJob>(`${this.baseUrl}/videos/${videoId}/transcribe`, body);
  }

  getVideoTranscription(videoId: string, includeDetails = true): Observable<Transcription> {
    return this.http.get<Transcription>(
      `${this.baseUrl}/videos/${videoId}/transcription?include_details=${includeDetails}`
    );
  }

  getVideoHighlights(videoId: string, selectedOnly = false): Observable<Highlight[]> {
    return this.http.get<Highlight[]>(
      `${this.baseUrl}/videos/${videoId}/highlights?selected_only=${selectedOnly}`
    );
  }

  getVideoClips(videoId: string): Observable<Clip[]> {
    return this.http.get<Clip[]>(`${this.baseUrl}/videos/${videoId}/clips`);
  }

  getProjectClips(projectId: string): Observable<Clip[]> {
    return this.http.get<Clip[]>(`${this.baseUrl}/projects/${projectId}/clips`);
  }

  renderClip(
    clipId: string,
    body: {
      reframing_mode?: string;
      subtitle_preset?: string;
      burn_subtitles?: boolean | null;
      preview?: boolean;
      configuration?: Partial<ClipConfiguration> | Record<string, unknown>;
    } = {}
  ): Observable<ProcessingJob> {
    return this.http.post<ProcessingJob>(`${this.baseUrl}/clips/${clipId}/render`, body);
  }

  getClipConfiguration(clipId: string): Observable<ClipConfigurationOut> {
    return this.http.get<ClipConfigurationOut>(`${this.baseUrl}/clips/${clipId}/configuration`);
  }

  patchClipConfiguration(
    clipId: string,
    body: Record<string, unknown>
  ): Observable<ClipConfigurationOut> {
    return this.http.patch<ClipConfigurationOut>(`${this.baseUrl}/clips/${clipId}/configuration`, body);
  }

  applyConfigurationToClips(
    clipIds: string[],
    configuration: Record<string, unknown>,
    confirmOverwrite = true
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/clips/apply-configuration`, {
      clip_ids: clipIds,
      configuration,
      confirm_overwrite: confirmOverwrite,
    });
  }

  previewClip(clipId: string, body: Record<string, unknown> = {}): Observable<ProcessingJob> {
    return this.http.post<ProcessingJob>(`${this.baseUrl}/clips/${clipId}/preview`, body);
  }

  batchRenderClips(body: {
    clip_ids: string[];
    configuration?: Record<string, unknown>;
    apply_to_all?: boolean;
    confirm_overwrite?: boolean;
  }): Observable<ProcessingJob> {
    return this.http.post<ProcessingJob>(`${this.baseUrl}/clips/batch-render`, body);
  }

  listExportProfiles(): Observable<ExportProfile[]> {
    return this.http.get<ExportProfile[]>(`${this.baseUrl}/export-profiles`);
  }

  createExportProfile(body: {
    name: string;
    slug?: string;
    description?: string;
    config_json: ClipConfiguration;
  }): Observable<ExportProfile> {
    return this.http.post<ExportProfile>(`${this.baseUrl}/export-profiles`, body);
  }

  updateExportProfile(
    id: string,
    body: { name?: string; description?: string; config_json?: ClipConfiguration }
  ): Observable<ExportProfile> {
    return this.http.patch<ExportProfile>(`${this.baseUrl}/export-profiles/${id}`, body);
  }

  deleteExportProfile(id: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/export-profiles/${id}`);
  }

  listAspectPresets(): Observable<AspectPreset[]> {
    return this.http.get<AspectPreset[]>(`${this.baseUrl}/export-options/aspect-ratios`);
  }

  patchClip(
    clipId: string,
    body: Partial<Clip> & { start_seconds?: number; end_seconds?: number }
  ): Observable<Clip> {
    return this.http.patch<Clip>(`${this.baseUrl}/clips/${clipId}`, body);
  }

  exportClips(clipIds: string[]): Observable<ProcessingJob> {
    return this.http.post<ProcessingJob>(`${this.baseUrl}/clips/export`, {
      clip_ids: clipIds,
      render_if_needed: true,
    });
  }

  deleteClip(clipId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/clips/${clipId}`);
  }

  getAudioStudio(clipId: string): Observable<AudioStudioState> {
    return this.http.get<AudioStudioState>(`${this.baseUrl}/clips/${clipId}/audio`);
  }

  updateMixSettings(clipId: string, settings: AudioMixSettings): Observable<AudioMixSettings> {
    return this.http.put<AudioMixSettings>(`${this.baseUrl}/clips/${clipId}/audio/mix-settings`, settings);
  }

  applyAudioPreset(clipId: string, presetSlug: string): Observable<AudioStudioState> {
    return this.http.post<AudioStudioState>(`${this.baseUrl}/clips/${clipId}/audio/apply-preset`, {
      preset_slug: presetSlug,
    });
  }

  updateAudioTrack(
    trackId: string,
    patch: Partial<AudioTrack>
  ): Observable<AudioTrack> {
    return this.http.patch<AudioTrack>(`${this.baseUrl}/audio-tracks/${trackId}`, patch);
  }

  deleteAudioTrack(trackId: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/audio-tracks/${trackId}`);
  }

  uploadAudioTrack(
    clipId: string,
    trackType: string,
    file: File,
    options: { label?: string; volume?: number; ducking_enabled?: boolean } = {}
  ): Observable<AudioTrack> {
    const form = new FormData();
    form.append('track_type', trackType);
    form.append('file', file);
    if (options.label) form.append('label', options.label);
    if (options.volume != null) form.append('volume', String(options.volume));
    if (options.ducking_enabled != null) form.append('ducking_enabled', String(options.ducking_enabled));
    return this.http.post<AudioTrack>(`${this.baseUrl}/clips/${clipId}/audio-tracks`, form);
  }

  transcribeTrackForSubtitles(
    clipId: string,
    trackId: string,
    body: { language?: string; whisper_model?: string; mute_original?: boolean } = {}
  ): Observable<ProcessingJob> {
    return this.http.post<ProcessingJob>(
      `${this.baseUrl}/clips/${clipId}/audio-tracks/${trackId}/transcribe-for-subtitles`,
      body
    );
  }

  listSubtitlePresets(): Observable<SubtitlePreset[]> {
    return this.http.get<SubtitlePreset[]>(`${this.baseUrl}/subtitle-presets`);
  }

  listJobs(): Observable<ProcessingJob[]> {
    return this.http.get<ProcessingJob[]>(`${this.baseUrl}/jobs`);
  }

  getJob(id: string): Observable<ProcessingJob> {
    return this.http.get<ProcessingJob>(`${this.baseUrl}/jobs/${id}`);
  }

  cancelJob(id: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/jobs/${id}/cancel`, {});
  }

  getSettings(): Observable<AppSettings> {
    return this.http.get<AppSettings>(`${this.baseUrl}/settings`);
  }

  updateSettings(patch: Partial<AppSettings>): Observable<AppSettings> {
    return this.http.patch<AppSettings>(`${this.baseUrl}/settings`, patch);
  }

  getSystemStatus(): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(`${this.baseUrl}/system/status`);
  }

  clearCache(body: {
    kind?: string;
    video_id?: string;
    older_than_hours?: number;
  } = { kind: 'all' }): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(`${this.baseUrl}/system/cache/clear`, body);
  }

  unloadWhisper(): Observable<Record<string, unknown>> {
    return this.http.post<Record<string, unknown>>(`${this.baseUrl}/system/gpu/unload-whisper`, {});
  }

  retryJob(jobId: string): Observable<ProcessingJob> {
    return this.http.post<ProcessingJob>(`${this.baseUrl}/jobs/${jobId}/retry`, {});
  }

  getClipWaveforms(clipId: string, numPeaks = 480): Observable<ClipWaveforms> {
    return this.http.get<ClipWaveforms>(`${this.baseUrl}/clips/${clipId}/waveforms?num_peaks=${numPeaks}`);
  }

  diarizeVideo(
    videoId: string,
    body: { engine?: string; max_speakers?: number } = { engine: 'local' }
  ): Observable<ProcessingJob> {
    return this.http.post<ProcessingJob>(`${this.baseUrl}/videos/${videoId}/diarize`, body);
  }

  listSpeakers(videoId: string): Observable<Speaker[]> {
    return this.http.get<Speaker[]>(`${this.baseUrl}/videos/${videoId}/speakers`);
  }

  renameSpeaker(speakerId: string, displayName: string): Observable<Speaker> {
    return this.http.patch<Speaker>(`${this.baseUrl}/speakers/${speakerId}`, {
      display_name: displayName,
    });
  }

  getDiarizationStatus(): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(`${this.baseUrl}/diarization/status`);
  }
}
