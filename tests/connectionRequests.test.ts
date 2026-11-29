import { describe, it } from 'vitest';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';

const migrationFiles = readdirSync('supabase/migrations').filter((name) => name.endsWith('.sql'));
const schema = migrationFiles.map((name) => readFileSync(`supabase/migrations/${name}`, 'utf8')).join('\n');
const gigPage = readFileSync('src/pages/GigDetails.tsx', 'utf8');
const profilePage = readFileSync('src/pages/FreelancerProfilePage.tsx', 'utf8');
const agreementPanel = readFileSync('src/components/jobs/AgreementPanel.tsx', 'utf8');

describe('connection request access rules', () => {
  it('only permits request participants to read requests', () => {
    assert.match(schema, /Participants can view connection requests/);
    assert.match(schema, /auth\.uid\(\) = requester_id OR auth\.uid\(\) = freelancer_id/);
  });

  it('requires the authenticated freelancer to accept a pending request', () => {
    assert.match(schema, /_request\.freelancer_id <> auth\.uid\(\)/);
    assert.match(schema, /_request\.status <> 'pending'/);
    assert.match(schema, /SET status = 'accepted', conversation_id = _conversation/);
  });

  it('does not allow public pages to create a direct conversation', () => {
    for (const source of [gigPage, profilePage]) {
      assert.match(source, /ConnectionRequestPanel/);
      assert.doesNotMatch(source, /getOrCreateConversation|from\(['"]conversations['"]\)\.insert/);
    }
  });

  it('only sends direct messages between participants of an existing conversation', () => {
    assert.match(schema, /Participants can send messages/);
    assert.match(schema, /c\.id = conversation_id/);
    assert.match(schema, /c\.buyer_id = auth\.uid\(\) AND c\.freelancer_id = receiver_id/);
  });

  it('keeps job chats behind freelancer agreement acceptance', () => {
    assert.match(agreementPanel, /getOrCreateAgreementConversation\(a\.id\)/);
    assert.match(schema, /_agreement\.freelancer_accepted_at IS NULL AND _agreement\.order_id IS NULL/);
  });
});
