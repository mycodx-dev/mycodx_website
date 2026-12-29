-- 2026-12-24 Frontiers in Microbiology 논문 1건을 게시합니다.
-- /papers/treatment-driven-fixation-ndh-xdr-tb.pdf 배포 후 Supabase SQL Editor에서 postgres로 실행합니다.
-- 재실행해도 이후 관리자 편집과 비공개 상태를 유지합니다.
begin;
set local lock_timeout = '5s';
set local statement_timeout = '60s';
select pg_advisory_xact_lock(20261030, 1);

do $migration$
declare
  paper_id constant uuid := 'bb7b3315-dc91-497c-a4a5-000000000003';
  paper constant jsonb := $paper${
  "year": 2026,
  "title": "Treatment-driven fixation of a non-catalogue ndh adaptive mutation during longitudinal Mycobacterium tuberculosis evolution in a patient with XDR-TB",
  "authors": "Nuriya Sarsenbayeva, Jin-A Park, Jaewoo Moon, et al.",
  "mycodxAuthors": "Jin-A Park · JeongA Kim · Sungweon Ryoo",
  "journal": "Frontiers in Microbiology",
  "volume": "17",
  "article": "2034566",
  "description": {
    "ko": "광범위 약제내성 결핵(XDR-TB) 환자 한 명을 장기 추적해 2023년 WHO 변이 목록에 없는 ndh 유전자 변이가 치료 중 결핵균 집단에 고정되는 과정을 분석한 연구입니다.",
    "en": "This study tracked how an ndh mutation absent from the 2023 WHO catalogue became fixed in the Mycobacterium tuberculosis population of one patient during treatment for extensively drug-resistant tuberculosis (XDR-TB).",
    "fr": "Cette étude a suivi la fixation d’une mutation du gène ndh au sein de la population de Mycobacterium tuberculosis chez un patient traité pour une tuberculose ultrarésistante (XDR-TB). Cette mutation ne figure pas dans le catalogue 2023 de l’OMS.",
    "ja": "広範囲薬剤耐性結核（XDR-TB）の患者1名を長期にわたり追跡し、2023年版のWHO変異カタログに記載されていないndh遺伝子の変異が治療中に結核菌集団に固定される過程を分析した研究です。"
  },
  "doi": "10.3389/fmicb.2026.2034566",
  "url": "/papers/treatment-driven-fixation-ndh-xdr-tb.pdf"
}$paper$::jsonb;
begin
  if current_user <> 'postgres' then raise exception 'Run as postgres'; end if;
  if not exists (select 1 from recruit_private.migrations where version = '202611050002_publications_cms') then
    raise exception 'Apply the publications CMS migration first';
  end if;
  if exists (select 1 from recruit_private.migrations where version = '202612300001_ndh_xdr_tb_publication') then
    raise notice 'Already applied. Existing edits and publication status are unchanged.';
    return;
  end if;

  lock table public.publications_posts in share row exclusive mode;
  if exists (
    select 1 from public.publications_posts
    where id = paper_id
       or lower(paper->>'doi') in (lower(draft->>'doi'), lower(published->>'doi'))
       or lower(paper->>'title') in (lower(draft->>'title'), lower(published->>'title'))
  ) then
    raise exception 'Publication already exists. Review the draft or published copy in /admin.';
  end if;

  insert into public.publications_posts (id, draft, published, published_version, published_at)
  values (paper_id, paper, paper, 1, now());
  insert into recruit_private.migrations (version) values ('202612300001_ndh_xdr_tb_publication');
end
$migration$;
commit;

select published->>'title' as title, published->>'url' as pdf_path, published is not null as is_published
from public.publications_posts
where id = 'bb7b3315-dc91-497c-a4a5-000000000003';
