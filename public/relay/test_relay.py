import threading, unittest, http.client
from unittest.mock import patch
import relay

class Test(unittest.TestCase):
    def test_actions(self):
        with patch.object(relay,'WINDOWS',True), relay.ThreadingHTTPServer(('127.0.0.1',0),relay.Handler) as server, patch('relay.launch') as launch:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            for origin,name,code in [(relay.URL,'notepad',204),(relay.URL,'cmd',400),('https://example.org','paint',403)]:
                c=http.client.HTTPConnection(*server.server_address)
                c.request('POST','/launch',relay.json.dumps({'name':name}),{'Origin':origin,'Host':relay.HOST,'Content-Type':'application/json'})
                self.assertEqual(c.getresponse().status,code)
                c.close()
            launch.assert_called_once_with('notepad')
            server.shutdown()
if __name__=='__main__':
    unittest.main()
