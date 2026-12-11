import json

from django.contrib.staticfiles import finders
from django.test import TestCase
from django.urls import reverse


class ProposalViewsTests(TestCase):
    def test_index_renders_with_static_tags(self):
        response = self.client.get(reverse('core:index'))
        self.assertEqual(response.status_code, 200)
        html = response.content.decode('utf-8')
        self.assertIn('/static/css/style.css', html)
        self.assertIn('/static/js/script.js', html)
        self.assertIn('/static/images/teddy_1_welcome.png', html)

    def test_static_assets_resolve(self):
        assets = [
            'css/style.css',
            'js/script.js',
            'images/teddy_1_welcome.png',
            'images/teddy_2_curious.png',
            'images/teddy_3_happy.png',
            'images/teddy_4_angry.png',
            'images/teddy_5_letter.png',
            'images/teddy_6_pity.png',
            'images/teddy_7_pleading.png',
            'images/teddy_8_crying.png',
            'images/teddy_9_sad.png',
            'images/teddy_10_celebrate.png',
        ]
        for asset in assets:
            self.assertIsNotNone(finders.find(asset), f'Missing static asset: {asset}')

    def test_record_event_endpoint(self):
        response = self.client.post(
            reverse('core:record_event'),
            data=json.dumps({'stage': 'stage6', 'action': 'accepted', 'no_clicks': 2}),
            content_type='application/json',
        )
        self.assertEqual(response.status_code, 201)
        payload = response.json()
        self.assertEqual(payload['status'], 'ok')
        self.assertEqual(payload['event']['action'], 'accepted')
