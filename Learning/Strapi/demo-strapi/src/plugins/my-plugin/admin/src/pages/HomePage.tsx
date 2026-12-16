import {
  Box,
  Typography,
  Button,
  Flex,
  Grid,
  Badge,
  Divider,
} from '@strapi/design-system';
import { Plus, Information } from '@strapi/icons';

const HomePage = () => {
  return (
    <Box padding={8} background="neutral100">

      {/* Header */}
      <Flex justifyContent="space-between" alignItems="center" paddingBottom={6}>
        <Box>
          <Typography variant="alpha" as="h1">My Plugin</Typography>
          <Box paddingTop={1}>
            <Typography variant="epsilon" textColor="neutral500">
              Manage your plugin content from here
            </Typography>
          </Box>
        </Box>
        <Button startIcon={<Plus />} size="L">
          Add New
        </Button>
      </Flex>

      <Divider />

      {/* Stats Cards */}
      <Grid.Root gap={4} paddingTop={6} paddingBottom={6}>
        <Grid.Item col={4}>
          <Box background="neutral0" padding={6} hasRadius shadow="tableShadow">
            <Flex justifyContent="space-between" alignItems="center">
              <Typography variant="sigma" textColor="neutral600">TOTAL ITEMS</Typography>
              <Badge active>Active</Badge>
            </Flex>
            <Box paddingTop={3}>
              <Typography variant="alpha" textColor="primary600">24</Typography>
            </Box>
            <Box paddingTop={1}>
              <Typography variant="pi" textColor="neutral500">+3 this week</Typography>
            </Box>
          </Box>
        </Grid.Item>

        <Grid.Item col={4}>
          <Box background="neutral0" padding={6} hasRadius shadow="tableShadow">
            <Flex justifyContent="space-between" alignItems="center">
              <Typography variant="sigma" textColor="neutral600">PUBLISHED</Typography>
              <Badge>Done</Badge>
            </Flex>
            <Box paddingTop={3}>
              <Typography variant="alpha" textColor="success600">18</Typography>
            </Box>
            <Box paddingTop={1}>
              <Typography variant="pi" textColor="neutral500">75% of total</Typography>
            </Box>
          </Box>
        </Grid.Item>

        <Grid.Item col={4}>
          <Box background="neutral0" padding={6} hasRadius shadow="tableShadow">
            <Flex justifyContent="space-between" alignItems="center">
              <Typography variant="sigma" textColor="neutral600">PENDING</Typography>
              <Badge error>Review</Badge>
            </Flex>
            <Box paddingTop={3}>
              <Typography variant="alpha" textColor="warning600">6</Typography>
            </Box>
            <Box paddingTop={1}>
              <Typography variant="pi" textColor="neutral500">Needs attention</Typography>
            </Box>
          </Box>
        </Grid.Item>
      </Grid.Root>

      {/* Info Section */}
      <Box background="neutral0" padding={6} hasRadius shadow="tableShadow">
        <Flex alignItems="center" gap={2} paddingBottom={4}>
          <Information />
          <Typography variant="beta">Getting Started</Typography>
        </Flex>
        <Divider />
        <Box paddingTop={4}>
          <Flex direction="column" gap={3}>
            <Flex gap={2} alignItems="center">
              <Box background="primary100" padding={2} hasRadius>
                <Typography textColor="primary600" variant="sigma">01</Typography>
              </Box>
              <Typography textColor="neutral700">Configure your plugin settings</Typography>
            </Flex>
            <Flex gap={2} alignItems="center">
              <Box background="primary100" padding={2} hasRadius>
                <Typography textColor="primary600" variant="sigma">02</Typography>
              </Box>
              <Typography textColor="neutral700">Add your first item using the button above</Typography>
            </Flex>
            <Flex gap={2} alignItems="center">
              <Box background="primary100" padding={2} hasRadius>
                <Typography textColor="primary600" variant="sigma">03</Typography>
              </Box>
              <Typography textColor="neutral700">Publish and manage your content</Typography>
            </Flex>
          </Flex>
        </Box>
      </Box>

    </Box>
  );
};

export { HomePage };