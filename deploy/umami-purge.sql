-- Purge des données de mesure d'audience de plus de 25 mois (durée maximale recommandée par la CNIL
-- pour une mesure d'audience exemptée de consentement, annoncée sur /donnees-personnelles).
-- Installé en /etc/umami/purge.sql par installer-umami.sh et lancé chaque nuit par umami-purge.timer.
-- Umami n'a pas de clés étrangères entre ces tables : l'ordre ne sert qu'à la lisibilité.
\set ON_ERROR_STOP on
begin;
delete from event_data     where created_at < now() - interval '25 months';
delete from session_data   where created_at < now() - interval '25 months';
delete from revenue        where created_at < now() - interval '25 months';
delete from heatmap_event  where created_at < now() - interval '25 months';
delete from session_replay where created_at < now() - interval '25 months';
delete from error_event    where created_at < now() - interval '25 months';
delete from session_link   where created_at < now() - interval '25 months';
delete from website_event  where created_at < now() - interval '25 months';
-- Une session (identifiant renouvelé chaque mois) n'est supprimée qu'une fois tous ses événements partis.
delete from session s
 where s.created_at < now() - interval '25 months'
   and not exists (select 1 from website_event e where e.session_id = s.session_id);
commit;
