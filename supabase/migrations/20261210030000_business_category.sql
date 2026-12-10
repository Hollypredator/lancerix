-- "İşletme & Uzmanlık": finance, investor decks, audit prep, export consulting.
-- Work experienced professionals do on the side; it used to hide under OTHER.
-- Profiles store service values (not this enum), so only projects/contracts
-- created in this category need it. Additive: no existing row changes.
alter type public.project_category add value if not exists 'BUSINESS' before 'OTHER';
