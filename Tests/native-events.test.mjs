import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createHostEvents} from '../Bridge/Adapter/HostEvents.mjs';
test('only built-in file menu commands dispatch to the recovered UI',()=>{
  const events=createHostEvents(), received=[];
  const id=events.register(x=>received.push(x.payload.args[0]));
  assert.equal(events.listen({event:'inkora',handler:id}),id);
  assert.equal(events.command('file.open'),true);
  assert.equal(events.command('file.save'),true);
  assert.equal(events.command('update:install'),false);
  assert.deepEqual(received,['file.open','file.save']);
  events.unlisten({eventId:id});
  events.command('file.saveAs');
  assert.equal(received.length,2);
});
