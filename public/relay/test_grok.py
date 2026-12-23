import unittest,json
from unittest.mock import patch
import relay
class GrokTest(unittest.TestCase):
    @patch('relay.http.client.HTTPSConnection')
    def test_response(self,connection):
        with self.assertRaises(ValueError):
            relay.grok([{'role':'system','content':'hello'}])
        connection.assert_not_called()
        fake=connection.return_value.getresponse.return_value
        fake.status=200
        fake.read.return_value=json.dumps({'output':[{'type':'message','content':[{'type':'output_text','text':'open paint'}]}]})
        with patch.object(relay,'launch') as launch:
            self.assertEqual(relay.grok([{'role':'user','content':'hello'}]),'open paint')
            launch.assert_not_called()
        payload=json.loads(connection.return_value.request.call_args.args[2])
        self.assertFalse(payload['store'])
        self.assertNotIn('tools',payload)
