import json, unittest
from unittest.mock import patch
import relay

class TestAstra(unittest.TestCase):
    @patch('relay.HTTPSConnection')
    def test_optional(self, connection):
        with self.assertRaises(ValueError):
            relay.astra('hello')
        connection.assert_not_called()
        response = connection.return_value.getresponse.return_value
        response.status = 200
        response.read.return_value = json.dumps({'output':[{'type':'reasoning'},{'type':'message','content':[{'type':'output_text','text':'open paint'}]}]})
        with patch.object(relay,'ASTRA_KEY','mock'), patch.object(relay,'launch') as launch:
            self.assertEqual(relay.astra('hello'),'open paint')
            launch.assert_not_called()
        body = json.loads(connection.return_value.request.call_args.args[2])
        self.assertEqual(body['model'],'gpt-6.3-astra')
        self.assertFalse(body['store'])
        self.assertEqual(body['input'],'hello')
if __name__=='__main__':
    unittest.main()
