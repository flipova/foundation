// Written by hand: the showroom shows this file as it is, and renders it.
import { Grid, Card, Text } from '../../components/ui';

export default function Example() {
  return (
    <Grid columns={3} space="4">
      {['One', 'Two', 'Three', 'Four', 'Five', 'Six'].map((n) => (
        <Card key={n} size="sm">
          <Text>{n}</Text>
        </Card>
      ))}
    </Grid>
  );
}

/** The props the playground starts from (its controls are generated from the contract). */
export const playground = { columns: 3, space: '4', children: 'Grid' };
