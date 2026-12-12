create index connected_accounts_store_idx on public.connected_accounts(store_id);
create index scan_results_store_idx on public.scan_results(store_id);
update public.stores set discovery_supported=false, data_source=null, notes='No permitted public feed for Prime Gaming offers is implemented; discovery unsupported.' where id='amazon';